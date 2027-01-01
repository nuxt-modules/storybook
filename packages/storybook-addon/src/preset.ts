import { fileURLToPath } from 'node:url'
import { normalize, resolve } from 'pathe'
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
  resolveMockedComponents,
  resolveMockedImports,
} from './node/mocks/calls'
import { readMockedNames } from './node/mocks/mocked-names'
import { mockComponentsPlugin } from './node/plugins/mock-components'
import { mockImportsPlugin } from './node/plugins/mock-imports'
import { storyFilesPlugin } from './node/plugins/story-files'
import { storyHooksPlugins } from './node/plugins/story-hooks'
import { vueNativeCsfPlugin } from './node/plugins/vue-native-csf'
import { readDisabledModules } from './node/module/disabled-modules'
import { mergeViteConfig } from './node/vite-config'
import type { StorybookConfig } from './types.d'

export * from '@storybook/vue3-vite/preset'

const PREVIEW_ENTRY = normalize(
  fileURLToPath(new URL('preview', import.meta.url)),
)

export const addons: string[] = [
  normalize(
    fileURLToPath(import.meta.resolve('@storybook/addon-vue-csf/preset')),
  ),
]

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

// load nuxt before the import parser
let loadedNuxt: ReturnType<typeof loadNuxtViteConfig> | undefined

/** Merges the Nuxt app's Vite config into the one @storybook/vue3-vite built. */
export const viteFinal: StorybookConfig['viteFinal'] = async (
  config,
  options,
) => {
  const storybookViteConfig = await vueViteFinal(config, options)
  loadedNuxt = loadNuxtViteConfig(
    storybookViteConfig.root,
    options.configType === 'DEVELOPMENT',
    await readDisabledModules(options),
  )
  const { components, imports, nuxt, serverComponentRuntime, viteConfig } =
    await loadedNuxt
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
  const hooks = await storyHooks(options)
  return mergeConfig(finalViteConfig, {
    plugins: [
      // Story files plugin to handle story-specific logic and hooks.
      storyFilesPlugin(resolveComponent),
      vueNativeCsfPlugin(resolveComponent, hooks),
      // Story hooks plugin to handle story-specific hooks.
      ...storyHooksPlugins(hooks),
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
  const { components, unimport } = await (loadedNuxt ??
    loadNuxtViteConfig(
      resolve(options.configDir, '..'),
      options.configType === 'DEVELOPMENT',
      await readDisabledModules(options),
    ))
  return nuxtImportParsers(parsers, components, unimport)
}

type Options = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

function storyHooks(options: Options): Promise<string[] | undefined> {
  return readNamesOption(options, 'storyHooks', 'annotation names')
}
