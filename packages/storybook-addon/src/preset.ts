import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, normalize, resolve } from 'pathe'
import { viteFinal as vueViteFinal } from '@storybook/vue3-vite/preset'
import { mergeConfig } from 'vite'
import type { ImportParser } from 'storybook/internal/core-server'
import type { PresetProperty } from 'storybook/internal/types'
import { readNamesOption } from './node/framework-options'
import { nuxtImportParsers } from './node/import-parsers'
import { loadNuxtViteConfig } from './node/load-nuxt'
import {
  BUILT_IN_MOCKS,
  createComponentResolver,
  readMockedNames,
  resolveMockedComponents,
  resolveMockedImports,
} from './node/mocks/calls'
import { mockComponentsPlugin } from './node/plugins/mock-components'
import { mockImportsPlugin } from './node/plugins/mock-imports'
import { storyFilesPlugin } from './node/plugins/story-files'
import { storyHooksPlugins } from './node/plugins/story-hooks'
import { readDisabledModules } from './node/module/disabled-modules'
import { mergeViteConfig } from './node/vite-config'
import type { StorybookConfig } from './types.d'

export * from '@storybook/vue3-vite/preset'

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

export const staticDirs: PresetProperty<'staticDirs'> = async (
  entries = [],
  options,
) => {
  const { publicDirs } = await loadNuxt(options)
  const otherDirs = entries.filter(
    (dir) =>
      typeof dir === 'string' ||
      !publicDirs.some(
        ({ from, to }) => from === normalize(dir.from) && to === dir.to,
      ),
  )

  return options.configType === 'PRODUCTION'
    ? [...[...publicDirs].reverse(), ...otherDirs]
    : [...otherDirs, ...publicDirs]
}

export const favicon = async (
  value: string | undefined,
  options: Options,
): Promise<string | undefined> => {
  const { publicDirs } = await loadNuxt(options)
  return (
    publicDirs
      .filter(({ to }) => to === '/')
      .flatMap(({ from }) => [
        join(from, 'favicon.svg'),
        join(from, 'favicon.ico'),
      ])
      .find((file) => existsSync(file)) ?? value
  )
}

/** Merges the Nuxt app's Vite config into the one @storybook/vue3-vite built. */
export const viteFinal: StorybookConfig['viteFinal'] = async (
  config,
  options,
) => {
  const storybookViteConfig = await vueViteFinal(config, options)
  const { components, imports, nuxt, serverComponentRuntime, viteConfig } =
    await loadNuxt(options)
  const finalViteConfig = await mergeViteConfig(
    storybookViteConfig,
    viteConfig,
    nuxt,
  )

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
    ],
  })
}

export const experimental_importParsers = async (
  parsers: ImportParser[],
  options: Options,
): Promise<ImportParser[]> => {
  const { components, unimport } = await loadNuxt(options)
  return nuxtImportParsers(parsers, components, unimport)
}

const loadedNuxts = new WeakMap<object, ReturnType<typeof loadNuxtViteConfig>>()

type Options = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

function loadNuxt(options: Options): ReturnType<typeof loadNuxtViteConfig> {
  const key = options.presetsList ?? options
  let loaded = loadedNuxts.get(key)
  if (!loaded) {
    // Stored before any await so concurrent preset calls share the load
    loaded = readDisabledModules(options).then((disabledModules) =>
      loadNuxtViteConfig(
        resolve(options.configDir, '..'),
        options.configType === 'DEVELOPMENT',
        disabledModules,
      ),
    )
    loadedNuxts.set(key, loaded)
  }
  return loaded
}

function storyHooks(options: Options): Promise<string[] | undefined> {
  return readNamesOption(options, 'storyHooks', 'annotation names')
}
