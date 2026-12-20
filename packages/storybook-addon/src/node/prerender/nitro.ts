import { mkdir, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'pathe'
import { parseURL } from 'ufo'
import type { NuxtConfig } from '@nuxt/schema'
import { instanceCacheDir, removeCacheDir } from '../cache-dirs'
import { loadStorybookNuxt } from '../load-nuxt'
import type { ServerRoutesManifest } from './output'
import {
  SERVER_ROUTES_MANIFEST,
  hashedFileOf,
  outputFileOf,
  outputPathOf,
} from './output'

export interface PrerenderOptions {
  disabledModules: string[]
  /** Whether a path is a server route of the Nuxt app, rather than a page its renderer answers. */
  matches: (path: string) => boolean
  /** The Storybook output, where the route files and their manifest go. */
  outDir: string
  root: string | undefined
  /** The URLs to prerender, as the preview requests them, query included. */
  routes: string[]
}

/** The route of the Nitro prerenderer, Nitro v2 and v3 alike. */
interface PrerenderRoute {
  contentType?: string
  data?: ArrayBuffer
  error?: { status?: number; statusCode?: number }
  route: string
  skip?: boolean
}

interface PrerenderNitro {
  hooks: {
    hook: ((
      name: 'prerender:generate',
      hook: (route: PrerenderRoute) => Promise<void>,
    ) => void) &
      ((name: 'prerender:done', hook: () => void) => void)
  }
  options: { prerender: { ignore: unknown[] } }
}

// Stops the build once prerendered: the static output of Nuxt, and its `dist` link in the app, are not needed
const PRERENDERED = new Error(
  '[nuxt-storybook] The server routes are prerendered',
)

/**
 * Prerenders the given server routes with Nitro, in a production build of the Nuxt app, and
 * writes their responses alone into the Storybook output, with a manifest of their content types.
 */
export async function prerenderServerRoutes({
  disabledModules,
  matches,
  outDir,
  root,
  routes: urls,
}: PrerenderOptions): Promise<ServerRoutesManifest> {
  const manifest: ServerRoutesManifest = {}
  const routes = urls.filter((url) => {
    const matched = matches(parseURL(url).pathname)
    if (!matched) {
      console.warn(
        `[nuxt-storybook] Skipped prerendering '${url}': no server route of the Nuxt app answers it`,
      )
    }
    return matched
  })
  if (routes.length > 0) {
    await prerender(root, disabledModules, routes, outDir, manifest)
  }
  // Also without routes: the static preview reads it
  await writeFile(
    outputPathOf(outDir, SERVER_ROUTES_MANIFEST),
    JSON.stringify(manifest, null, 2),
  )
  return manifest
}

async function prerender(
  root: string | undefined,
  disabledModules: string[],
  routes: string[],
  outDir: string,
  manifest: ServerRoutesManifest,
): Promise<void> {
  const { buildNuxt } = await import('@nuxt/kit')
  // Nitro decodes the routes it prerenders
  const requested = new Map(
    routes.map((route) => [safeDecodeURI(route), route]),
  )
  const cacheDir = await instanceCacheDir(root ?? process.cwd(), 'prerender')
  const nuxt = await loadStorybookNuxt(root, {
    dev: false,
    disabledModules,
    overrides: {
      buildDir: resolve(cacheDir, 'build'),
      typesDir: resolve(cacheDir, 'build'),
      nitro: {
        output: { dir: resolve(cacheDir, 'output') },
        preset: 'static',
        prerender: {
          crawlLinks: false,
          failOnError: false,
          routes: [...requested.keys()],
        },
      },
    } as NuxtConfig,
  })

  nuxt.hook('nitro:init', (instance: unknown) => {
    const nitro = instance as PrerenderNitro
    // Nuxt adds its pages, such as `/` and `/200.html`
    nitro.options.prerender.ignore.push(
      (route: string) => !requested.has(route),
    )
    nitro.hooks.hook('prerender:done', () => {
      throw PRERENDERED
    })
    nitro.hooks.hook('prerender:generate', async (route) => {
      // Nitro writes nothing: the Storybook output gets the requested routes alone
      route.skip = true
      const url = requested.get(route.route)
      if (!url) {
        return
      }
      if (route.error || !route.data) {
        // Nitro v2 errors have a `statusCode`, Nitro v3 ones a `status`
        const status = route.error?.statusCode ?? route.error?.status
        console.warn(
          `[nuxt-storybook] Could not prerender the server route '${url}' (${status ?? 'no content'})`,
        )
        return
      }
      const file = await writeRouteFile(outDir, url, Buffer.from(route.data))
      if (file) {
        manifest[url] = {
          contentType: route.contentType ?? 'application/octet-stream',
          file,
        }
      }
    })
  })

  try {
    await nuxt.ready()
    await buildNuxt(nuxt).catch((error: unknown) => {
      if (error !== PRERENDERED) {
        throw error
      }
    })
  } finally {
    await nuxt.close()
    await removeCacheDir(cacheDir)
  }
}

/**
 * Writes the file of a route, never over a file of Storybook. A route whose path a directory
 * holds, or whose directory a file holds, such as `/api/users` next to `/api/users/1`, gets a hashed file.
 */
export async function writeRouteFile(
  outDir: string,
  url: string,
  data: Buffer,
): Promise<string | undefined> {
  for (const file of new Set([outputFileOf(url), hashedFileOf(url)])) {
    const path = outputPathOf(outDir, file)
    // oxlint-disable-next-line eslint/no-await-in-loop -- the hashed file only when the first one fails
    const existing = await stat(path).catch(() => undefined)
    if (existing?.isFile()) {
      console.warn(
        `[nuxt-storybook] Skipped the server route '${url}': '${file}' is already in the Storybook output`,
      )
      return undefined
    }
    // oxlint-disable-next-line eslint/no-await-in-loop
    if (!existing && (await writeNewFile(path, data))) {
      return file
    }
  }
  console.warn(
    `[nuxt-storybook] Could not write the server route '${url}' into the Storybook output`,
  )
  return undefined
}

// False when a file holds a directory of the path, or the path appeared meanwhile
async function writeNewFile(path: string, data: Buffer): Promise<boolean> {
  try {
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, data, { flag: 'wx' })
    return true
  } catch {
    return false
  }
}

function safeDecodeURI(route: string): string {
  try {
    return decodeURI(route)
  } catch {
    return route
  }
}
