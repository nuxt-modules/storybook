import { readFile } from 'node:fs/promises'
import { resolvePath } from 'mlly'
import { dirname, normalize } from 'pathe'
import type { Nuxt } from '@nuxt/schema'
import type { Plugin } from 'vite'
import { distDir } from '../../dirs'

const NITRO_PACKAGES = ['nitro', 'nitropack']

const NODE_MODULES_RE = /[\\/]node_modules[\\/]/

const ADDON_DIR = normalize(dirname(distDir))

export function h3AliasPlugin(nuxt: Nuxt): Plugin {
  let h3Path: Promise<string | undefined> | undefined
  return {
    name: 'nuxt-storybook:h3-alias',
    enforce: 'pre',
    async resolveId(id, importer, options) {
      if (id !== 'h3' || (importer && isForeignDependency(importer))) {
        return undefined
      }
      const path = await (h3Path ??= resolveH3Path(nuxt))
      return path
        ? this.resolve(path, importer, { ...options, skipSelf: true })
        : undefined
    },
  }
}

async function resolveH3Path(nuxt: Nuxt): Promise<string | undefined> {
  const urls = [nuxt.options.rootDir, ...(nuxt.options.modulesDir ?? [])]
  const h3Package =
    (await tryResolve('h3/package.json', urls)) ??
    (await resolveThroughNitro(urls))
  return h3Package ? normalize(dirname(h3Package)) : undefined
}

function isForeignDependency(importer: string): boolean {
  const path = normalize(importer)
  return NODE_MODULES_RE.test(path) && !path.startsWith(`${ADDON_DIR}/`)
}

async function resolveThroughNitro(
  urls: string[],
): Promise<string | undefined> {
  const nuxtPackage = await tryResolve('nuxt/package.json', urls)
  if (!nuxtPackage) {
    return undefined
  }
  // Nuxt 4.6+ moved nitro behind `@nuxt/nitro-server`
  // Nuxt 3 depends on it directly
  const hostPackage =
    (await tryResolve('@nuxt/nitro-server/package.json', [
      dirname(nuxtPackage),
    ])) ?? nuxtPackage
  const { dependencies = {} } = JSON.parse(
    await readFile(hostPackage, 'utf8'),
  ) as { dependencies?: Record<string, string> }
  const nitroName = NITRO_PACKAGES.find((name) => name in dependencies)
  const nitroPackage =
    nitroName &&
    (await tryResolve(`${nitroName}/package.json`, [dirname(hostPackage)]))
  return nitroPackage
    ? tryResolve('h3/package.json', [dirname(nitroPackage)])
    : undefined
}

function tryResolve(id: string, urls: string[]): Promise<string | undefined> {
  return resolvePath(id, { url: urls }).catch(() => undefined)
}
