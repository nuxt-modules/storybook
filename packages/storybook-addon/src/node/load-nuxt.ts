import { existsSync } from 'node:fs'
import { resolve } from 'pathe'
import type {
  Component,
  Nuxt,
  ViteConfig as NuxtViteConfig,
} from '@nuxt/schema'
import type { Import, Unimport } from 'unimport'
import type { UserConfig as ViteConfig } from 'vite'
import { runtimeDir } from '../dirs'
import { removeDisabledModules } from './module/disabled-modules'
import { replaceFetchTemplates } from './templates/fetch'

interface LoadedNuxt {
  components: Component[]
  /** The runtime auto-imports, modules' included. */
  imports: Import[]
  nuxt: Nuxt
  publicDirs: { from: string; to: string }[]
  serverComponentRuntime: string
  unimport: Unimport
  viteConfig: ViteConfig
}

export async function loadNuxtViteConfig(
  root: string | undefined,
  dev = false,
  disabledModules: string[] = [],
): Promise<LoadedNuxt> {
  const { buildNuxt, createResolver, loadNuxt } = await import('@nuxt/kit')

  const resolver = createResolver(runtimeDir)

  const nuxt = await loadNuxt({
    cwd: root,
    dev,
    overrides: {
      appId: 'nuxt-app',
      buildId: 'storybook',
      devtools: { enabled: false },
      experimental: {
        appManifest: false,
      },
      pages: true,
      ssr: false,
    },
    ready: false,
  })

  if (nuxt.options.builder !== '@nuxt/vite-builder') {
    throw new Error(
      // oxlint-disable-next-line typescript/restrict-template-expressions, typescript/no-base-to-string -- builder is a string union type, so it should be safe to use in template literal
      `Storybook-Nuxt does not support '${nuxt.options.builder}' for now.`,
    )
  }

  nuxt.options.build.transpile.push(runtimeDir)

  nuxt.hook('modules:before', () =>
    removeDisabledModules(nuxt, disabledModules),
  )
  nuxt.hook('module:before', (module) => {
    const ids = [module.name, module.meta?.name, module.meta?.configKey].filter(
      (id): id is string => !!id,
    )
    if (
      module.meta?.storybook === false ||
      ids.some((id) => disabledModules.includes(id))
    ) {
      if (module.meta) {
        module.meta.disabled = true
      }
    }
  })

  let unimport: Unimport | undefined
  nuxt.hook('imports:context', (context) => {
    unimport = context
  })

  let nitroOptions:
    | { publicAssets?: { baseURL?: string; dir?: string }[] }
    | undefined
  nuxt.hook('nitro:init', (nitro) => {
    nitroOptions = nitro.options
  })

  let components: Component[] = []
  nuxt.hook('components:extend', (registered) => {
    components = registered
  })

  nuxt.hook('app:templates', (app) => {
    replaceFetchTemplates(app.templates)
  })

  nuxt.hook('pages:routerOptions', ({ files }) => {
    files.push({ path: resolve(runtimeDir, 'app/router.options') })
  })

  nuxt.hook('pages:extend', async (pages) => {
    pages.push({
      file: await resolver.resolvePath(
        resolve(runtimeDir, 'app/fallback-page'),
      ),
      name: 'storybook-fallback',
      path: '/:pathMatch(.*)*',
    })
  })

  await nuxt.ready()
  if (!unimport) {
    throw new Error('[nuxt-storybook] Nuxt did not set up its auto-imports')
  }

  const clientDir = resolve(nuxt.options.buildDir, 'dist/client')
  const publicDirs = (nitroOptions?.publicAssets ?? []).flatMap(
    ({ baseURL, dir }) =>
      dir &&
      dir !== clientDir &&
      !dir.startsWith(`${clientDir}/`) &&
      existsSync(dir)
        ? [{ from: dir, to: baseURL || '/' }]
        : [],
  )
  const viteConfig = await captureClientViteConfig(nuxt, buildNuxt)
  return {
    components,
    imports: await unimport.getImports(),
    nuxt,
    publicDirs,
    serverComponentRuntime: resolve(
      nuxt.options.appDir,
      '../components/runtime/server-component',
    ),
    unimport,
    viteConfig,
  }
}

function asViteConfig(config: Readonly<NuxtViteConfig>): ViteConfig {
  return config
}

function captureClientViteConfig(
  nuxt: Nuxt,
  buildNuxt: (nuxt: Nuxt) => Promise<void>,
): Promise<ViteConfig> {
  return new Promise<ViteConfig>((done, reject) => {
    nuxt.hook('vite:configResolved', (config, { isClient }) => {
      if (isClient) {
        done(asViteConfig(config))
        // Stop the build process, as we don't need to build the Nuxt app
        throw new Error('_stop_')
      }
    })

    buildNuxt(nuxt).catch((error: unknown) => {
      if (!String(error).includes('_stop_')) {
        reject(error)
      }
    })
  }).finally(() => nuxt.close())
}
