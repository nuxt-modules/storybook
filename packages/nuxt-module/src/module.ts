import { defineNuxtModule } from '@nuxt/kit'
import { experimental_vitePlugin } from '@storybook/vite-plugin'
import defu from 'defu'
import type { Nuxt } from '@nuxt/schema'
import { relative, resolve } from 'pathe'
import { readPackageJSON } from 'pkg-types'
import { satisfies } from 'semver'
import { joinURL, withTrailingSlash } from 'ufo'
import type { PluginOption } from 'vite'
import type { LogLevel } from './logger'
import { colors, logger } from './logger'

export type * from '@storybook-vue/nuxt'

export interface ModuleOptions {
  /**
   * The route where the Storybook application is served by the Nuxt dev server.
   *
   * @default '/_storybook'
   */
  route: string

  /**
   * Log level for the terminal output.
   *
   * @default nuxt.options.logLevel
   */
  logLevel: LogLevel

  /**
   * Enable the module
   * @default true
   */
  enabled: boolean
}

declare module '@nuxt/schema' {
  interface ModuleMeta {
    /**
     * Installs the module when Storybook loads the Nuxt app.
     *
     * @default true
     * @remarks `false` skips the module's options, hooks and setup in Storybook.
     */
    storybook?: boolean
  }
}

const MIN_VITE_DEVTOOLS_VERSION = '0.9.2'

export default defineNuxtModule<ModuleOptions>({
  defaults: (nuxt) => ({
    enabled: true,
    logLevel: nuxt.options.logLevel === 'silent' ? 0 : 3,
    route: '/_storybook',
  }),
  meta: {
    compatibility: {
      builder: {
        // Not compatible with webpack
        webpack: false,
      },
      // Pre-releases such as 5.0.0-alpha.0 too
      nuxt: '^4.0.0-0 || ^5.0.0-0',
    },
    configKey: 'storybook',
    name: '@nuxtjs/storybook',
  },
  async setup(options, nuxt) {
    if (!options.enabled) {
      return
    }
    logger.level = options.logLevel

    const configDir = resolve(nuxt.options.rootDir, '.storybook')
    nuxt.options.typescript = defu(nuxt.options.typescript, {
      tsConfig: {
        include: [relative(nuxt.options.buildDir, resolve(configDir, '**/*'))],
      },
    })

    if (!nuxt.options.dev) {
      return
    }

    logger.verbose('🔌  Storybook Module Setup')

    const isUsingViteDevtools =
      Boolean(nuxt.options.vite?.devtools) &&
      (await isViteDevtoolsSupported(nuxt))

    nuxt.hook('vite:extendConfig', (config, { isClient }) => {
      if (isClient) {
        config.plugins!.push(
          withPreConfigureServer(
            experimental_vitePlugin({
              base: options.route,
              configDir,
              devtools: isUsingViteDevtools,
            }),
          ),
        )
      }
    })

    nuxt.hook('listen', (_server, listener) => {
      logger.log(
        `  ➜ Storybook: ${colors.underline(withTrailingSlash(joinURL(listener.url, options.route)))}`,
      )
    })

    if (!isUsingViteDevtools) {
      nuxt.hook('devtools:customTabs', (tabs) => {
        tabs.push({
          icon: 'devicon:storybook',
          name: 'nuxt-storybook',
          title: 'Storybook',
          view: {
            src: withTrailingSlash(options.route),
            type: 'iframe',
          },
        })
      })
    }
  },
})

/**
 * Nuxt 5 specific
 * Nitro's dev middleware renders every unclaimed route as a page
 * Storybook's middleware has to be registered before it.
 */
function withPreConfigureServer(plugin: PluginOption): PluginOption {
  if (Array.isArray(plugin)) {
    return plugin.map(withPreConfigureServer)
  }
  if (!plugin || plugin instanceof Promise || !plugin.configureServer) {
    return plugin
  }
  const hook = plugin.configureServer
  return {
    ...plugin,
    configureServer: {
      handler: typeof hook === 'function' ? hook : hook.handler,
      order: 'pre',
    },
  }
}
// todo remove in 2027
async function isViteDevtoolsSupported(nuxt: Nuxt): Promise<boolean> {
  try {
    const { version } = await readPackageJSON('@vitejs/devtools', {
      from: [nuxt.options.rootDir, ...nuxt.options.modulesDir],
    })
    if (
      version &&
      satisfies(version, `>=${MIN_VITE_DEVTOOLS_VERSION}`, {
        includePrerelease: true,
      })
    ) {
      return true
    }
    logger.verbose(
      `@vitejs/devtools ${version} is older than ${MIN_VITE_DEVTOOLS_VERSION}, using the Nuxt DevTools tab`,
    )
  } catch {
    logger.verbose(
      '@vitejs/devtools could not be resolved, using the Nuxt DevTools tab',
    )
  }
  return false
}
