import { execFile } from 'node:child_process'
import { createReadStream } from 'node:fs'
import { mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { expect, test } from '@playwright/test'
import { dirname, extname, join, resolve } from 'pathe'

// What a plain static host knows of the files: their extension
const CONTENT_TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

const playgroundDir = fileURLToPath(new URL('../playground', import.meta.url))

let outDir: string | undefined
let origin: string
let closeServer: (() => Promise<void>) | undefined

// One build for the file, in one worker, and with one browser: the static output is the same for all
test.describe.configure({ mode: 'serial' })
test.skip(
  ({ browserName }) => browserName !== 'chromium',
  'The static Storybook is built and checked once, with Chromium',
)

test.beforeAll(async ({ browserName }) => {
  if (browserName !== 'chromium') {
    return
  }
  // A production build of the playground, next to its dev servers
  test.setTimeout(600_000)
  outDir = await mkdtemp(join(tmpdir(), 'nuxt-storybook-static-'))
  const storybook = createRequire(`${playgroundDir}/`).resolve(
    'storybook/package.json',
  )
  await promisify(execFile)(
    process.execPath,
    [
      resolve(dirname(storybook), 'dist/bin/dispatcher.js'),
      'build',
      '--output-dir',
      outDir,
      '--quiet',
    ],
    {
      cwd: playgroundDir,
      // `.storybook/main.ts` of the playground prerenders with it only
      env: { ...process.env, PLAYGROUND_PRERENDER: 'true' },
      maxBuffer: 64 * 1024 * 1024,
    },
  )
  const server = createServer((req, res) => {
    const path = join(
      outDir!,
      decodeURIComponent(new URL(req.url!, 'http://x').pathname),
    )
    stat(path).then(
      (stats) => {
        if (!stats.isFile()) {
          throw new Error('Not a file')
        }
        res.setHeader(
          'content-type',
          CONTENT_TYPES[extname(path)] ?? 'application/octet-stream',
        )
        createReadStream(path).pipe(res)
      },
      () => {
        res.statusCode = 404
        res.end()
      },
    )
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  closeServer = () => new Promise((done) => server.close(() => done()))
})

test.afterAll(async () => {
  await closeServer?.()
  if (outDir) {
    await rm(outDir, { force: true, recursive: true })
  }
})

test('the static Storybook holds the prerendered server routes, and no Nuxt pages', async () => {
  const manifest = JSON.parse(
    await readFile(join(outDir!, 'nuxt-server-routes.json'), 'utf8'),
  ) as Record<string, { contentType: string; file: string }>
  const routeFiles = (
    await Promise.all(
      ['_ipx', 'api', '_nuxt-server-routes'].map((dir) =>
        readdir(join(outDir!, dir), { recursive: true }).then(
          (files) =>
            files.map((file) => `${dir}/${file.replaceAll('\\', '/')}`),
          () => [],
        ),
      ),
    )
  ).flat()
  const files = await Promise.all(
    routeFiles.map(async (file) =>
      (await stat(join(outDir!, file))).isFile() ? [file] : [],
    ),
  )

  expect(manifest['/api/users']).toStrictEqual({
    // Nitro v3 adds the charset
    contentType: expect.stringMatching(/^application\/json\b/),
    file: 'api/users',
  })
  expect(Object.keys(manifest)).toContain('/_ipx/w_48&f_webp/landscape.jpg')
  expect(files.flat().toSorted()).toStrictEqual(
    Object.values(manifest)
      .map(({ file }) => file)
      .toSorted(),
  )
  await expect(
    Promise.any(
      ['200.html', '404.html', '_nuxt/builds'].map((file) =>
        stat(join(outDir!, file)),
      ),
    ),
  ).rejects.toThrow('All promises were rejected')
})

test('the static Storybook renders the stories using server routes, without a server', async ({
  page,
}) => {
  await page.goto(
    `${origin}/iframe.html?viewMode=story&id=nuxt-server-users--from-server`,
  )
  await expect
    .poll(() => page.locator('#storybook-root li').allTextContents(), {
      timeout: 30_000,
    })
    .toStrictEqual(['nuxt', 'storybook'])

  await page.goto(
    `${origin}/iframe.html?viewMode=story&id=nuxt-server-image--from-ipx`,
  )
  await expect
    .poll(
      () =>
        page
          .locator('#storybook-root img')
          .evaluateAll((images) =>
            (images as HTMLImageElement[]).map((image) => [
              image.getAttribute('src'),
              image.naturalWidth > 0,
            ]),
          ),
      { timeout: 30_000 },
    )
    .toStrictEqual([
      ['/_ipx/w_48&f_webp/landscape.jpg', true],
      [expect.stringMatching(/^\/_ipx\//), true],
    ])
})
