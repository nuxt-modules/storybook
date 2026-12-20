import type { Nuxt } from '@nuxt/schema'
import { joinURL } from 'ufo'
import type { Nitro } from '../load-nuxt'
import type { ResolvedServerOptions } from '../server/options'
import { createRouteMatcher, nitroRoutes } from '../server/routes'
import { collectServerRoutes } from './collect'
import { prerenderServerRoutes } from './nitro'

export interface StoryRoutesOptions {
  disabledModules: string[]
  /** The Nitro of the Nuxt app the preview bundle was built with. */
  nitro: Nitro
  nuxt: Nuxt
  outDir: string
  root: string
  server: ResolvedServerOptions
}

/**
 * Prerenders the server routes the built stories request, and the listed ones, into the
 * Storybook output, so that a static host answers them.
 */
export async function prerenderStoryRoutes({
  disabledModules,
  nitro,
  nuxt,
  outDir,
  root,
  server,
}: StoryRoutesOptions): Promise<void> {
  const listed = (server.prerender && server.prerender.routes) || []
  const matches = createRouteMatcher(nitroRoutes(nitro, server.routes))
  const collected = await collectServerRoutes({
    // Served at the root, unlike the Nuxt build assets
    fallbackDirs: nitro.options.publicAssets
      .filter(({ baseURL = '/' }) => baseURL === '/')
      .map(({ dir }) => dir),
    matches,
    outDir,
    root,
  })
  const routes = prerenderRoutes(collected, listed, nitro.options.baseURL)
  console.info(
    `[nuxt-storybook] Prerendering ${routes.length} server routes of the stories`,
  )
  const manifest = await prerenderServerRoutes({
    disabledModules,
    matches,
    outDir,
    root: nuxt.options.rootDir,
    routes,
  })
  console.info(
    `[nuxt-storybook] Prerendered ${Object.keys(manifest).length} of ${routes.length} server routes`,
  )
}

/** The collected routes, which carry the app base URL, and the listed ones, relative to it. */
export function prerenderRoutes(
  collected: string[],
  listed: string[],
  baseURL: string,
): string[] {
  return [
    ...new Set([
      ...collected,
      ...listed.map((route) => joinURL(baseURL, route)),
    ]),
  ].toSorted()
}
