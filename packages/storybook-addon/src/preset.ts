import { fileURLToPath } from 'node:url'
import { normalize, resolve } from 'pathe'
import { viteFinal as vueViteFinal } from '@storybook/vue3-vite/preset'
import { mergeConfig } from 'vite'
import type { ImportParser } from 'storybook/internal/core-server'
import type { PresetProperty } from 'storybook/internal/types'
import { readNamesOption } from './node/framework-options'
import { nuxtImportParsers } from './node/import-parsers'
import { loadNuxtViteConfig } from './node/load-nuxt'
import type { LoadedNuxt } from './node/load-nuxt'
import {
  BUILT_IN_MOCKS,
  createComponentResolver,
  readMockedNames,
  resolveMockedComponents,
  resolveMockedImports,
} from './node/mocks/calls'
import { mockComponentsPlugin } from './node/plugins/mock-components'
import { mockImportsPlugin } from './node/plugins/mock-imports'
import { prerenderServerRoutesPlugin } from './node/plugins/prerender-server-routes'
import { serverRoutesPlugin } from './node/plugins/server-routes'
import { storyFilesPlugin } from './node/plugins/story-files'
import { storyHooksPlugins } from './node/plugins/story-hooks'
import { readDisabledModules } from './node/module/disabled-modules'
import { prerenderStoryRoutes } from './node/prerender'
import { hasChromium } from './node/prerender/collect'
import { SERVER_ROUTES_MANIFEST } from './node/prerender/output'
import { readServerOption } from './node/server/options'
import { nitroRoutes } from './node/server/routes'
import { withPublicDirs } from './node/static-dirs'
import { mergeViteConfig } from './node/vite-config'
import type { StorybookConfig } from './types.d'

export * from '@storybook/vue3-vite/preset'

type Options = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

type StaticDir = string | { from: string; to: string }

interface NuxtLoad {
  key: string
  loaded: Promise<LoadedNuxt>
  root: string
}

/** Extensionless, so Vite picks the built `.mjs` next to this module. */
const PREVIEW_ENTRY = normalize(
  fileURLToPath(new URL('preview', import.meta.url)),
)

export const core: PresetProperty<'core'> = async (config, options) => {
  const framework = await options.presets.apply('framework')

  return {
    ...config,
    builder: {
      name: fileURLToPath(import.meta.resolve('@storybook/builder-vite')),
      options:
        typeof framework === 'string' ? {} : framework.options.builder || {},
    },
    renderer: fileURLToPath(import.meta.resolve('@storybook/vue3/preset')),
  }
}

export const previewAnnotations: PresetProperty<'previewAnnotations'> = (
  entry = [],
) => [...entry, PREVIEW_ENTRY]

/** Merges the Nuxt app's Vite config into the one @storybook/vue3-vite built. */
export const viteFinal: StorybookConfig['viteFinal'] = async (
  config,
  options,
) => {
  const storybookViteConfig = await vueViteFinal(config, options)
  const {
    components,
    imports,
    nitro,
    nuxt,
    server,
    serverComponentRuntime,
    serverMode: mode,
    viteConfig,
  } = await claimNuxt(
    options,
    normalize(storybookViteConfig.root ?? resolve(options.configDir, '..')),
  )
  const serverOptions = await readServerOption(options)
  // Without a server route, there is nothing to prerender, nor a manifest to read
  const prerender =
    mode === 'prerender' &&
    !!nitro &&
    !!serverOptions?.prerender &&
    (nitroRoutes(nitro, serverOptions.routes).length > 0 ||
      !!serverOptions.prerender.routes?.length)
  const finalViteConfig = await mergeViteConfig(
    storybookViteConfig,
    viteConfig,
    nuxt,
    prerender ? SERVER_ROUTES_MANIFEST : undefined,
  )
  const disabledModules = (await readDisabledModules(options)) ?? []

  const names = await readMockedNames(options)
  const resolveComponent = createComponentResolver(
    components,
    nuxt.options.alias,
  )
  const mockedImports = resolveMockedImports(
    [...new Set([...BUILT_IN_MOCKS, ...names.imports])],
    imports,
  )
  const mockedComponents = resolveMockedComponents(
    names.components,
    resolveComponent,
  )
  return mergeConfig(finalViteConfig, {
    plugins: [
      // Story files plugin to handle story-specific logic and hooks.
      storyFilesPlugin(resolveComponent),
      // Story hooks plugin to handle story-specific hooks.
      ...storyHooksPlugins(await storyHooks(options)),
      // Mock imports plugin to handle mocked imports.
      mockImportsPlugin(mockedImports, mockedComponents),
      // Mock components plugin to handle mocked components.
      mockComponentsPlugin(mockedComponents, serverComponentRuntime),
      // Answers the Nuxt server routes with the Nuxt dev server.
      ...(server ? [serverRoutesPlugin(server, serverOptions?.routes)] : []),
      // Prerenders the server routes the built stories use.
      ...(prerender
        ? [
            prerenderServerRoutesPlugin((outDir) =>
              prerenderStoryRoutes({
                disabledModules,
                nitro: nitro!,
                nuxt,
                outDir,
                root: resolve(options.configDir, '..'),
                server: serverOptions!,
              }),
            ),
          ]
        : []),
    ],
  })
}

export const experimental_importParsers = async (
  parsers: ImportParser[],
  options: Options,
): Promise<ImportParser[]> => {
  const { components, unimport } = await sharedNuxt(options)
  return nuxtImportParsers(parsers, components, unimport)
}

/** Serves the public directories of the Nuxt app, as Nuxt does. */
export const staticDirs: PresetProperty<'staticDirs'> = async (
  dirs = [],
  options,
) => {
  // In `nuxt dev`, the host Nuxt serves them
  if (isEmbedded(options)) {
    return dirs
  }
  const { nitro, nuxt } = await sharedNuxt(options)
  // `main.ts` lists its own after the presets
  const listed: StaticDir[] =
    options.presetsList?.flatMap(({ preset }) =>
      Array.isArray(preset?.staticDirs) ? preset.staticDirs : [],
    ) ?? []
  // `@storybook/builder-vite` copies the Vite `public/` into the static Storybook, at its root
  if (options.configType === 'PRODUCTION' && nuxt.options.app.baseURL === '/') {
    listed.push(resolve(options.configDir, '..', 'public'))
  }
  return withPublicDirs(dirs, nuxt, nitro, options.configDir, listed)
}

// Started by `staticDirs` or `experimental_importParsers` ahead of `viteFinal`, which takes it over once
let pendingLoad: NuxtLoad | undefined

// The one of the last `viteFinal`
let currentLoad: NuxtLoad | undefined

// Every `viteFinal` loads Nuxt afresh, as before the presets shared it
function claimNuxt(options: Options, root: string): Promise<LoadedNuxt> {
  const key = loadKey(options)
  const pending =
    pendingLoad?.key === key && pendingLoad.root === root
      ? pendingLoad
      : undefined
  if (pendingLoad && !pending) {
    discardLoad(pendingLoad)
  }
  pendingLoad = undefined
  const load = pending ?? startLoad(options, root)
  if (currentLoad && currentLoad !== load) {
    discardLoad(currentLoad)
  }
  currentLoad = load
  return load.loaded
}

function sharedNuxt(options: Options): Promise<LoadedNuxt> {
  const key = loadKey(options)
  if (currentLoad?.key === key) {
    return currentLoad.loaded
  }
  if (pendingLoad?.key !== key) {
    if (pendingLoad) {
      discardLoad(pendingLoad)
    }
    pendingLoad = startLoad(options, resolve(options.configDir, '..'))
  }
  return pendingLoad.loaded
}

function startLoad(options: Options, root: string): NuxtLoad {
  const load: NuxtLoad = {
    key: loadKey(options),
    loaded: loadNuxt(options, root),
    root,
  }
  // A failed load is tried again
  load.loaded.catch(() => {
    if (pendingLoad === load) {
      pendingLoad = undefined
    }
    if (currentLoad === load) {
      currentLoad = undefined
    }
  })
  return load
}

// A kept-alive Nuxt closes once no Vite server forwards to it
function discardLoad(load: NuxtLoad): void {
  load.loaded.then(
    ({ server }) => server?.closeIfIdle(),
    () => {},
  )
}

function loadKey(options: Options): string {
  return `${options.configDir}:${options.configType}`
}

async function loadNuxt(options: Options, root: string): Promise<LoadedNuxt> {
  const dev = options.configType === 'DEVELOPMENT'
  const disabledModules = await readDisabledModules(options)
  const mode = await serverMode(options, root)
  if (mode !== 'dev') {
    return loadNuxtViteConfig(root, dev, disabledModules, mode)
  }
  // `storybook dev` starts without the Nuxt server rather than fail for it
  return loadNuxtViteConfig(root, dev, disabledModules, mode).catch(
    (error: unknown) => {
      console.warn(
        '[nuxt-storybook] The Nuxt server could not start, so the server routes are not answered. Set `server: false` in the framework options to turn it off.',
        error,
      )
      return loadNuxtViteConfig(root, dev, disabledModules)
    },
  )
}

// Forwards the server routes in `storybook dev`, prerenders them in `storybook build`
async function serverMode(
  options: Options,
  root: string,
): Promise<'dev' | 'prerender' | undefined> {
  const server = await readServerOption(options)
  // In `nuxt dev`, the host Nuxt serves its own server routes
  if (!server || isEmbedded(options)) {
    return undefined
  }
  if (options.configType === 'DEVELOPMENT') {
    return 'dev'
  }
  if (options.configType !== 'PRODUCTION' || !server.prerender) {
    return undefined
  }
  // On by default only: a build without Chromium goes on as without the prerender
  if (!server.prerender.explicit && !(await hasChromium(root))) {
    console.info(
      '[nuxt-storybook] The server routes of the stories are not prerendered into the static Storybook: it runs them in Chromium with Playwright, which is not installed (`npx playwright install chromium`). Set `server: { prerender: false }` or `server: false` in the framework options to silence this.',
    )
    return undefined
  }
  return 'prerender'
}

// Whether `@storybook/vite-plugin` runs this Storybook inside the Vite server of `nuxt dev`
function isEmbedded(options: Options): boolean {
  return (
    options.presetsList?.some(
      ({ options: presetOptions }) =>
        typeof presetOptions === 'object' &&
        presetOptions !== null &&
        'vitePlugin' in presetOptions,
    ) ?? false
  )
}

function storyHooks(options: Options): Promise<string[] | undefined> {
  return readNamesOption(options, 'storyHooks', 'annotation names')
}
