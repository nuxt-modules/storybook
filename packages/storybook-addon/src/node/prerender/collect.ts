import { createReadStream, existsSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { pathToFileURL } from 'node:url'
import { resolvePath } from 'mlly'
import { extname, isAbsolute, join, relative, resolve } from 'pathe'

export interface CollectOptions {
  /** The Chromium of Playwright, resolved from `root` when not given. */
  chromium?: Chromium
  /** Served for the files the static copy of Storybook has not written yet, such as `public/`. */
  fallbackDirs: string[]
  /** Whether a path is a server route of the Nuxt app. */
  matches: (path: string) => boolean
  /** The Storybook output, its `iframe.html` included. */
  outDir: string
  /** Where Playwright resolves from. */
  root: string
  /** The time a story gets to render and play, in milliseconds. */
  timeout?: number
}

/** The parts of Playwright the collection uses. */
export interface Chromium {
  executablePath: () => string
  launch: () => Promise<Browser>
}

interface Browser {
  close: () => Promise<void>
  newPage: () => Promise<Page>
}

interface Page {
  evaluate: <T, A>(fn: (arg: A) => T | Promise<T>, arg: A) => Promise<T>
  goto: (url: string) => Promise<unknown>
  on: (event: 'request', listener: (request: Request) => void) => void
  waitForFunction: (
    fn: () => unknown,
    arg?: undefined,
    options?: { timeout: number },
  ) => Promise<unknown>
  waitForTimeout: (timeout: number) => Promise<void>
}

interface Request {
  method: () => string
  url: () => string
}

interface StoryResult {
  images: { base: string; src: string | null; srcset: string | null }[]
}

const PLAYWRIGHT_PACKAGES = [
  'playwright',
  'playwright-core',
  '@playwright/test',
]

const STORY_EVENTS = [
  'storyFinished',
  'storyErrored',
  'storyThrewException',
  'playFunctionThrewException',
  'storyMissing',
]

const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
}

const INDEX_TIMEOUT = 60_000

// The images may still load once the story is done
const SETTLE_DELAY = 500

/**
 * Runs every story of a built Storybook in headless Chromium, and lists the server routes they
 * request, with their query, and the `src` and `srcset` candidates of their images.
 */
export async function collectServerRoutes({
  chromium: givenChromium,
  fallbackDirs,
  matches,
  outDir,
  root,
  timeout = 15_000,
}: CollectOptions): Promise<string[]> {
  const chromium = givenChromium ?? (await loadChromium(root))
  const server = await serveDirs([outDir, ...fallbackDirs])
  const browser = await chromium.launch().catch((error: unknown) => {
    void server.close()
    throw new Error(
      `[nuxt-storybook] Could not launch Chromium to collect the server routes of the stories. Install it with \`npx playwright install chromium\`, or set \`server: { prerender: false }\` in the framework options.`,
      { cause: error },
    )
  })
  const routes = new Set<string>()
  const record = (url: string) => {
    const route = serverRouteOf(url, server.origin, matches)
    if (route) {
      routes.add(route)
    }
  }
  try {
    const page = await browser.newPage()
    page.on('request', (request) => {
      if (request.method() === 'GET') {
        record(request.url())
      }
    })
    // Storybook writes the index while it builds the preview
    await waitForFile(join(outDir, 'index.json'), INDEX_TIMEOUT)
    await page.goto(`${server.origin}/iframe.html`)
    await page
      .waitForFunction(
        () =>
          (
            globalThis as {
              __STORYBOOK_PREVIEW__?: { storyStoreValue?: unknown }
            }
          ).__STORYBOOK_PREVIEW__?.storyStoreValue,
        undefined,
        { timeout },
      )
      .catch((error: unknown) => {
        throw new Error(
          `[nuxt-storybook] The built preview did not start within ${timeout} ms, so the server routes of the stories could not be collected`,
          { cause: error },
        )
      })
    const ids = await page.evaluate(listStories, undefined)
    for (const id of ids) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- one story at a time in the page
      const { images } = await page.evaluate(runStory, {
        events: STORY_EVENTS,
        id,
        timeout,
      })
      // oxlint-disable-next-line eslint/no-await-in-loop
      await page.waitForTimeout(SETTLE_DELAY)
      for (const { base, src, srcset } of images) {
        for (const url of [src, ...srcsetUrls(srcset ?? '')]) {
          if (url) {
            record(new URL(url, base).href)
          }
        }
      }
    }
  } finally {
    await browser.close()
    await server.close()
  }
  return [...routes]
}

/** The URLs of the candidates of a `srcset`, such as `/a.jpg 1x, /b.jpg 2x`. */
export function srcsetUrls(srcset: string): string[] {
  const urls: string[] = []
  for (const candidate of srcset.matchAll(/(?:^|,)\s*(\S+)[^,]*/g)) {
    // A URL right before the next comma has no descriptor
    const url = candidate[1]?.replace(/,+$/, '')
    if (url) {
      urls.push(url)
    }
  }
  return urls
}

/** The path and query of a same-origin URL of a server route, `undefined` for another URL. */
export function serverRouteOf(
  url: string,
  origin: string,
  matches: (path: string) => boolean,
): string | undefined {
  const { origin: urlOrigin, pathname, search } = new URL(url, origin)
  return urlOrigin === origin && matches(pathname)
    ? pathname + search
    : undefined
}

/** Whether a Playwright package resolves from `root`, with its Chromium installed. */
export async function hasChromium(
  root: string,
  load: (root: string) => Promise<Chromium> = loadChromium,
): Promise<boolean> {
  try {
    return existsSync((await load(root)).executablePath())
  } catch {
    return false
  }
}

/** The Chromium of the first Playwright package `resolveModule` finds from `root`. */
export async function loadChromium(
  root: string,
  resolveModule: (id: string, root: string) => Promise<string> = (id) =>
    resolvePath(id, { url: root }),
): Promise<Chromium> {
  for (const name of PLAYWRIGHT_PACKAGES) {
    // oxlint-disable-next-line eslint/no-await-in-loop -- the first package found wins
    const path = await resolveModule(name, root).catch(() => undefined)
    if (path) {
      // oxlint-disable-next-line eslint/no-await-in-loop
      const playwright = (await import(pathToFileURL(path).href)) as {
        chromium?: Chromium
        default?: { chromium?: Chromium }
      }
      const chromium = playwright.chromium ?? playwright.default?.chromium
      if (chromium) {
        return chromium
      }
    }
  }
  throw new Error(
    `[nuxt-storybook] Prerendering the server routes runs the stories in Chromium with Playwright, which could not be found from '${root}'. Install \`playwright\` and its browser with \`npx playwright install chromium\`, or set \`server: { prerender: false }\` in the framework options.`,
  )
}

async function waitForFile(path: string, timeout: number): Promise<void> {
  const deadline = Date.now() + timeout
  // oxlint-disable-next-line eslint/no-await-in-loop -- polling the file
  while (!(await stat(path).catch(() => undefined))) {
    if (Date.now() > deadline) {
      throw new Error(
        `[nuxt-storybook] Storybook did not write '${path}' within ${timeout} ms, so the server routes of the stories could not be collected`,
      )
    }
    // oxlint-disable-next-line eslint/no-await-in-loop -- polling the file
    await new Promise((done) => setTimeout(done, 200))
  }
}

async function serveDirs(dirs: string[]) {
  const server = createServer((req, res) => {
    void (async () => {
      for (const dir of dirs) {
        // oxlint-disable-next-line eslint/no-await-in-loop -- the first directory holding the file wins
        const file = await fileIn(dir, req.url ?? '/')
        if (file) {
          res.setHeader(
            'content-type',
            CONTENT_TYPES[extname(file)] ?? 'application/octet-stream',
          )
          createReadStream(file)
            .on('error', () => {
              res.statusCode = 500
              res.end()
            })
            .pipe(res)
          return
        }
      }
      res.statusCode = 404
      res.end('Not Found')
    })()
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const { port } = server.address() as AddressInfo
  return {
    close: () => new Promise<void>((done) => server.close(() => done())),
    origin: `http://127.0.0.1:${port}`,
  }
}

async function fileIn(dir: string, url: string): Promise<string | undefined> {
  let pathname: string
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname)
  } catch {
    return undefined
  }
  const file = resolve(
    dir,
    `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`,
  )
  const inside = relative(dir, file)
  if (inside.startsWith('..') || isAbsolute(inside)) {
    return undefined
  }
  const stats = await stat(file).catch(() => undefined)
  return stats?.isFile() ? file : undefined
}

// Runs in the page
function listStories(): Promise<string[]> {
  const preview = (
    globalThis as {
      __STORYBOOK_PREVIEW__?: {
        extract: () => Promise<Record<string, unknown>>
      }
    }
  ).__STORYBOOK_PREVIEW__
  return preview!.extract().then((stories) => Object.keys(stories))
}

// Runs in the page
function runStory({
  events,
  id,
  timeout,
}: {
  events: string[]
  id: string
  timeout: number
}): Promise<StoryResult> {
  const channel = (
    globalThis as {
      __STORYBOOK_ADDONS_CHANNEL__?: {
        emit: (event: string, data: unknown) => void
        off: (event: string, listener: (data: unknown) => void) => void
        on: (event: string, listener: (data: unknown) => void) => void
      }
    }
  ).__STORYBOOK_ADDONS_CHANNEL__!
  return new Promise<void>((done) => {
    const timer = setTimeout(finish, timeout)
    function listener(data: unknown) {
      const storyId =
        typeof data === 'string'
          ? data
          : (data as { storyId?: string } | undefined)?.storyId
      if (storyId === undefined || storyId === id) {
        finish()
      }
    }
    function finish() {
      clearTimeout(timer)
      for (const event of events) {
        channel.off(event, listener)
      }
      done()
    }
    for (const event of events) {
      channel.on(event, listener)
    }
    channel.emit('setCurrentStory', { storyId: id, viewMode: 'story' })
  }).then(() => ({
    images: [...document.querySelectorAll('img, source')].map((element) => ({
      base: document.baseURI,
      src: element.getAttribute('src'),
      srcset: element.getAttribute('srcset'),
    })),
  }))
}
