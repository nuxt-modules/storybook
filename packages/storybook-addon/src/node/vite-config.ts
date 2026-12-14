import replace from '@rollup/plugin-replace'
import { resolvePath } from 'mlly'
import { normalize } from 'pathe'
import { mergeConfig } from 'vite'
import type { Nuxt } from '@nuxt/schema'
import type {
  EnvironmentOptions,
  Plugin,
  PluginOption,
  UserConfig as ViteConfig,
} from 'vite'
import { browserIndex, servableDirs } from '../dirs'
import { h3AliasPlugin } from './plugins/h3-alias'
import { previewOptionsPlugin } from './plugins/preview-options'

const PACKAGE_NAME_RE = /^@storybook-vue\/nuxt$/

const HOST_ONLY_PLUGINS = new Set(['nuxt:dev-server', 'nuxt:vite-node-server'])

// Nuxt 5 adds Nitro's Vite plugins: they mock the Vue compiler and retarget the client build
const NITRO_PLUGIN_PREFIX = 'nitro:'

export async function mergeViteConfig(
  storybookConfig: ViteConfig,
  nuxtConfig: ViteConfig,
  nuxt: Nuxt,
): Promise<ViteConfig> {
  const extendedConfig: ViteConfig = mergeConfig(
    {
      ...nuxtConfig,
      environments: nuxt.options.dev
        ? nuxtConfig.environments
        : withoutBuildTargets(nuxtConfig.environments),
      plugins: nuxtConfig.plugins && previewPlugins(nuxtConfig.plugins),
    },
    storybookConfig,
  )

  const vueBundlerPath = await resolveVueBundlerPath(nuxt)
  if (!vueBundlerPath) {
    console.warn(
      'Could not resolve `vue/dist/vue.esm-bundler.js`, keeping the bare Storybook alias for `vue`',
    )
  }

  // Storybook adds 'vue' as dependency that should be optimized, but nuxt explicitly excludes it from pre-bundling
  // Prioritize `optimizeDeps.exclude`. If same dep is in `include` and `exclude`, remove it from `include`
  const { include = [], exclude } = extendedConfig.optimizeDeps ?? {}
  const optimizeInclude = include.filter((dep) => !exclude?.includes(dep))

  optimizeInclude.push(
    // Add lodash/kebabCase, since it is still a cjs module
    // Imported in https://github.com/storybookjs/storybook/blob/480359d5e340d97476131781c69b4b5e3b724f57/code/renderers/vue3/src/docs/sourceDecorator.ts#L18
    // Todo; will be removed in SB 12
    '@nuxtjs/storybook > @storybook-vue/nuxt > @storybook/vue3 > lodash/kebabCase',
  )

  extendedConfig.optimizeDeps = {
    ...extendedConfig.optimizeDeps,
    include: optimizeInclude,
    // Vite is optimizing too aggressively sometimes and missing components that are using virtual files like #components.
    noDiscovery: true,
  }

  return mergeConfig(extendedConfig, {
    define: {
      'import.meta.client': 'true',
      'import.meta.server': 'false',
    },
    plugins: [
      replace({
        preventAssignment: true,
        values: {
          'import.meta.client': 'true',
          'import.meta.server': 'false',
        },
      }),
      previewOptionsPlugin({
        runtimeConfig: {
          app: nuxt.options.runtimeConfig.app,
          public: nuxt.options.runtimeConfig.public,
        },
      }).vite(),
      ...(vueBundlerPath ? [vueBundlerAliasPlugin(vueBundlerPath)] : []),
      h3AliasPlugin(nuxt),
    ],
    resolve: {
      alias: [{ find: PACKAGE_NAME_RE, replacement: browserIndex }],
    },
    server: {
      fs: { allow: servableDirs },
    },
  })
}

async function resolveVueBundlerPath(nuxt: Nuxt): Promise<string | undefined> {
  const path = await resolvePath('vue/dist/vue.esm-bundler.js', {
    url: [nuxt.options.rootDir, ...(nuxt.options.modulesDir ?? [])],
  }).catch(() => undefined)
  return path ? normalize(path) : undefined
}

// Nuxt 5 pins each environment's input and outDir, which would replace Storybook's iframe.html
function withoutBuildTargets(
  environments: ViteConfig['environments'],
): ViteConfig['environments'] {
  if (!environments) {
    return environments
  }
  return Object.fromEntries(
    Object.entries(environments).map(([name, environment]) => [
      name,
      { ...environment, build: withoutBuildTarget(environment.build) },
    ]),
  )
}

function withoutBuildTarget(
  build: EnvironmentOptions['build'],
): EnvironmentOptions['build'] {
  if (!build) {
    return build
  }
  const { outDir: _outDir, rolldownOptions, rollupOptions, ...options } = build
  return {
    ...options,
    ...(rolldownOptions && { rolldownOptions: withoutInput(rolldownOptions) }),
    ...(rollupOptions && { rollupOptions: withoutInput(rollupOptions) }),
  }
}

function withoutInput<T extends { input?: unknown }>({
  input: _input,
  ...options
}: T): Omit<T, 'input'> {
  return options
}

function previewPlugins(plugins: PluginOption[]): PluginOption[] {
  return plugins
    .filter(isPreviewPlugin)
    .map((plugin) => (Array.isArray(plugin) ? previewPlugins(plugin) : plugin))
}

function isPreviewPlugin(plugin: PluginOption): boolean {
  if (!plugin || !('name' in plugin)) {
    return true
  }
  return (
    !HOST_ONLY_PLUGINS.has(plugin.name) &&
    !plugin.name.startsWith(NITRO_PLUGIN_PREFIX)
  )
}

// #1049 alias vue to absolute esm-bundler path
function vueBundlerAliasPlugin(vueBundlerPath: string): Plugin {
  return {
    name: 'nuxt-storybook:vue-bundler-alias',
    // Nuxt set it in vite config
    enforce: 'post',
    config: () => ({ resolve: { alias: { vue: vueBundlerPath } } }),
  }
}
