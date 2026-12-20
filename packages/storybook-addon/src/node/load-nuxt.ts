import { instanceCacheDir, removeCacheDir } from './cache-dirs'
import { resolvePath } from 'mlly'
import { dirname, normalize, resolve } from 'pathe'
import { withoutTrailingSlash } from 'ufo'
import type {
  Component,
  Nuxt,
  NuxtConfig,
  ViteConfig as NuxtViteConfig,
} from '@nuxt/schema'
import type { Import, Unimport } from 'unimport'
import type { Plugin, UserConfig as ViteConfig } from 'vite'
import { runtimeDir } from '../dirs'
import { removeDisabledModules } from './module/disabled-modules'
import type { NuxtDevServer } from './server/forward'
import type { NitroRoutes } from './server/routes'
import { replaceFetchTemplates } from './templates/fetch'

export interface LoadedNuxt {
  components: Component[]
  /** The runtime auto-imports, modules' included. */
  imports: Import[]
  nitro?: Nitro
  nuxt: Nuxt
  /** The Nuxt dev server kept running to answer the server routes, with the `server` option. */
  server?: NuxtServer
  serverComponentRuntime: string
  /** How this Nuxt runs the server routes. */
  serverMode?: 'dev' | 'prerender'
  unimport: Unimport
  viteConfig: ViteConfig
}

/** The parts of a Nitro instance Storybook uses, Nitro v2 and v3 alike. */
export interface Nitro extends NitroRoutes {
  options: NitroRoutes['options'] & {
    /** Where Nitro v2 resolves its own dependencies from. */
    nodeModulesDirs?: string[]
    publicAssets: { baseURL?: string; dir: string }[]
  }
}

export interface NuxtServer {
  /** Counts a Vite server forwarding to this Nuxt, until the returned function releases it. */
  attach: () => () => Promise<void>
  close: () => Promise<void>
  /** Closes this Nuxt unless a Vite server forwards to it, else once the last one is released. */
  closeIfIdle: () => Promise<void>
  /** `nuxt.server`, which Nuxt sets as it builds. */
  handler: () => NuxtDevServer
  nitro: Nitro
  /** Where Nuxt resolves Nitro from, with the h3 a Nitro v2 dev server runs on. */
  nitroDirs: () => Promise<string[]>
  /** Resolves once the Nuxt build is done, and Nitro answers requests. */
  ready: Promise<void>
}

export const NUXT_DEV_SERVER_PLUGIN = 'nuxt-storybook:nuxt-dev-server'

/**
 * Loads the Nuxt app and captures its client Vite config. With `server: 'dev'`, the Nuxt build
 * goes on and its dev server keeps running, so that Storybook forwards the server routes to it.
 */
export async function loadNuxtViteConfig(
  root: string | undefined,
  dev = false,
  disabledModules: string[] = [],
  server?: 'dev' | 'prerender',
): Promise<LoadedNuxt> {
  const { buildNuxt, createResolver } = await import('@nuxt/kit')

  const resolver = createResolver(runtimeDir)

  const nuxt = await loadStorybookNuxt(root, {
    dev,
    disabledModules,
    overrides: await serverOverrides(root ?? process.cwd(), server),
  })

  let unimport: Unimport | undefined
  nuxt.hook('imports:context', (context) => {
    unimport = context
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

  let nitro: Nitro | undefined
  nuxt.hook('nitro:init', (instance: unknown) => {
    nitro = instance as Nitro
  })

  await nuxt.ready()
  if (!unimport) {
    throw new Error('[nuxt-storybook] Nuxt did not set up its auto-imports')
  }

  if (server === 'dev' && !nitro) {
    await nuxt.close()
    throw new Error('[nuxt-storybook] Nuxt did not set up its Nitro server')
  }
  const { built, viteConfig } =
    server === 'dev'
      ? await keepClientViteConfig(nuxt, buildNuxt).catch(
          async (error: unknown) => {
            await nuxt.close()
            throw error
          },
        )
      : { viteConfig: await captureClientViteConfig(nuxt, buildNuxt) }
  // The app generation, as the build starts, registers the components and scans the auto-imports
  return {
    components,
    imports: await unimport.getImports(),
    nitro,
    nuxt,
    server: built && nuxtServer(nuxt, nitro!, built),
    serverComponentRuntime: resolve(
      nuxt.options.appDir,
      '../components/runtime/server-component',
    ),
    serverMode: server,
    unimport,
    viteConfig,
  }
}

/** Loads the Nuxt app the way Storybook renders it, without the modules disabled in Storybook. */
export async function loadStorybookNuxt(
  root: string | undefined,
  {
    dev,
    disabledModules,
    overrides,
  }: {
    dev: boolean
    disabledModules: string[]
    overrides: NuxtConfig
  },
): Promise<Nuxt> {
  const { loadNuxt } = await import('@nuxt/kit')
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
      // `@nuxtjs/storybook` would embed Storybook in this Nuxt
      ...({ storybook: { enabled: false } } as NuxtConfig),
      ...overrides,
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
  return nuxt
}

// Copies the nested options, keeping the plugin instances Storybook shares with Nuxt
function snapshotConfig<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(snapshotConfig) as T
  }
  if (!isPlainObject(value)) {
    return value
  }
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      key === 'plugins' ? entry : snapshotConfig(entry),
    ]),
  ) as T
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const prototype: unknown = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function asViteConfig(config: Readonly<NuxtViteConfig>): ViteConfig {
  return config
}

// Out of the `.nuxt` of a `nuxt dev` that may run on the same app
async function serverOverrides(
  root: string,
  server: 'dev' | 'prerender' | undefined,
): Promise<NuxtConfig> {
  if (!server) {
    return {}
  }
  const buildDir = await instanceCacheDir(
    root,
    server === 'dev' ? 'dev' : 'build',
  )
  return {
    buildDir,
    // Nuxt ignores its own build directory only, not the `.nuxt` of the running `nuxt dev`
    ignore: ['.nuxt'],
    // Nuxt 4.7+ writes the types of the app into `.nuxt` else, pointing to this temporary directory
    ...({ typesDir: buildDir } as NuxtConfig),
  }
}

function nuxtServer(
  nuxt: Nuxt,
  nitro: Nitro,
  built: Promise<void>,
): NuxtServer {
  let attached = 0
  let closing: Promise<void> | undefined
  const close = () =>
    (closing ??= nuxt.close().then(() => removeCacheDir(nuxt.options.buildDir)))
  const ready = built.catch((error: unknown) => {
    console.error(
      '[nuxt-storybook] The Nuxt server failed to build: its routes answer with its error. Set `server: false` in the framework options to turn it off.',
      error,
    )
  })
  return {
    attach() {
      attached++
      let released = false
      return async () => {
        if (released) {
          return
        }
        released = true
        attached--
        if (attached === 0) {
          await close()
        }
      }
    },
    close,
    closeIfIdle: async () => {
      if (attached === 0) {
        await close()
      }
    },
    handler() {
      const server = nuxt.server as NuxtDevServer | undefined
      if (!server) {
        throw new Error(
          '[nuxt-storybook] Nuxt did not create its dev server: the server routes cannot be answered',
        )
      }
      return server
    },
    nitro,
    nitroDirs: () => nitroDirsOf(nuxt, nitro),
    ready,
  }
}

// From `@nuxt/nitro-server`, which depends on Nitro, then from Nitro's own modules directories
async function nitroDirsOf(nuxt: Nuxt, nitro: Nitro): Promise<string[]> {
  const resolveDir = async (id: string, url: string[]) =>
    resolvePath(`${id}/package.json`, { url }).then(
      (path) => `${dirname(path)}/`,
      () => undefined,
    )
  const nuxtDir = await resolveDir('nuxt', [
    nuxt.options.rootDir,
    ...nuxt.options.modulesDir,
  ])
  const nitroServerDir =
    nuxtDir && (await resolveDir('@nuxt/nitro-server', [nuxtDir]))
  return [
    ...(nitroServerDir ? [nitroServerDir] : []),
    ...(nitro.options.nodeModulesDirs ?? []),
  ]
}

// Nuxt goes on creating its own client Vite server, and Nitro on it, with the same plugins as Storybook's
async function keepClientViteConfig(
  nuxt: Nuxt,
  buildNuxt: (nuxt: Nuxt) => Promise<void>,
): Promise<{ built: Promise<void>; viteConfig: ViteConfig }> {
  const created = Promise.withResolvers<ViteConfig>()
  const serverWatchDirs = await nitroWatchDirs(nuxt)
  let viteConfig: ViteConfig | undefined
  nuxt.hook('vite:configResolved', (config, { isClient }) => {
    if (isClient) {
      // Before the Nuxt Vite server, created from the same object, applies its own settings to it
      viteConfig ??= snapshotConfig(asViteConfig(config))
    }
  })
  nuxt.hook('vite:extendConfig', (config, { isClient }) => {
    if (isClient) {
      config.plugins?.push(
        nuxtDevServerPlugin(
          resolve(nuxt.options.buildDir, 'vite'),
          serverWatchDirs,
          () => created.resolve(viteConfig!),
        ),
      )
    }
  })

  const built = buildNuxt(nuxt)
  built.catch(created.reject)
  return { built, viteConfig: await created.promise }
}

// Keeps the Nuxt Vite server from watching the app files, so that the Storybook one alone handles their HMR
function nuxtDevServerPlugin(
  cacheDir: string,
  watchDirs: string[] | undefined,
  created: () => void,
): Plugin {
  return {
    config(config) {
      config.cacheDir = cacheDir
      config.server = {
        ...config.server,
        // Nitro reloads its changed modules on HMR updates, which need no WebSocket
        hmr: watchDirs ? config.server?.hmr : false,
        watch: watchDirs && {
          ...config.server?.watch,
          ignored: (path: string) => !isOnWatchPath(normalize(path), watchDirs),
        },
        ws: false,
      }
    },
    // Storybook's server is created after this one, so its plugin hooks run last
    configureServer: { handler: () => created, order: 'post' },
    enforce: 'pre',
    name: NUXT_DEV_SERVER_PLUGIN,
  }
}

// Nitro runs in the Vite server of Nuxt 5, which rebuilds it as its server files change
async function nitroWatchDirs(nuxt: Nuxt): Promise<string[] | undefined> {
  const { experimental } = nuxt.options as {
    experimental: { nitroViteEnvironment?: boolean }
  }
  if (!experimental.nitroViteEnvironment) {
    return undefined
  }
  const { getLayerDirectories } = await import('@nuxt/kit')
  return getLayerDirectories(nuxt).flatMap(({ server, shared }) => [
    withoutTrailingSlash(server),
    withoutTrailingSlash(shared),
  ])
}

// A watched directory, a file in one, or a directory leading to one
function isOnWatchPath(path: string, dirs: string[]): boolean {
  return dirs.some(
    (dir) =>
      path === dir || path.startsWith(`${dir}/`) || dir.startsWith(`${path}/`),
  )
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
