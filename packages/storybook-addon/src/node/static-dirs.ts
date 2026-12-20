import { existsSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'pathe'
import { joinURL } from 'ufo'
import type { Nuxt } from '@nuxt/schema'
import type { Nitro } from './load-nuxt'

type StaticDir = string | { from: string; to: string }

/**
 * Appends the public directories of the Nuxt app, its layers' and modules' included, served at
 * the app base URL, the way Nitro serves them. Directories in `dirs` or `listed` are skipped.
 */
export function withPublicDirs(
  dirs: StaticDir[],
  nuxt: Nuxt,
  nitro: Nitro | undefined,
  configDir: string,
  listed: StaticDir[] = [],
): StaticDir[] {
  const skipped = new Set(
    [...dirs, ...listed].map((dir) => resolve(configDir, sourceOf(dir))),
  )
  const added: StaticDir[] = []
  for (const { baseURL = '/', dir } of nitro?.options.publicAssets ?? []) {
    const from = resolve(dir)
    // The Nuxt build output, served by Storybook's own Vite server
    if (skipped.has(from) || isInside(nuxt.options.buildDir, from)) {
      continue
    }
    skipped.add(from)
    if (existsSync(from)) {
      added.push({ from, to: joinURL(nuxt.options.app.baseURL, baseURL) })
    }
  }
  return [...dirs, ...added]
}

// The `from` of 'public:/assets', keeping the drive of 'C:\\public'
function sourceOf(dir: StaticDir): string {
  if (typeof dir !== 'string') {
    return dir.from
  }
  const colon = dir.lastIndexOf(':')
  return colon > 1 ? dir.slice(0, colon) : dir
}

function isInside(parent: string, path: string): boolean {
  const child = relative(parent, path)
  return !child.startsWith('..') && !isAbsolute(child)
}
