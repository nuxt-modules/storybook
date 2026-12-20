// @vitest-environment node

import type { Nuxt } from '@nuxt/schema'
import type {
  LoadedNuxt,
  NuxtServer,
} from '../packages/storybook-addon/src/node/load-nuxt'

vi.mock(
  import('../packages/storybook-addon/src/node/load-nuxt'),
  async (original) => ({
    ...(await original()),
    loadNuxtViteConfig:
      vi.fn<
        typeof import('../packages/storybook-addon/src/node/load-nuxt').loadNuxtViteConfig
      >(),
  }),
)
// The addon resolves its own `@storybook/vue3-vite`, not the one of the tests
const vuePreset = await vi.hoisted(async () => {
  const { createRequire } = await import('node:module')
  return createRequire(
    new URL('../packages/storybook-addon/package.json', import.meta.url),
  ).resolve('@storybook/vue3-vite/preset')
})
vi.mock(vuePreset, () => ({
  viteFinal: async (config: object) => config,
}))
vi.mock(import('../packages/storybook-addon/src/node/import-parsers'), () => ({
  nuxtImportParsers: (parsers: never[]) => parsers,
}))
vi.mock(import('../packages/storybook-addon/src/node/vite-config'), () => ({
  mergeViteConfig: vi.fn<() => Promise<object>>(async () => ({})),
}))
vi.mock(
  import('../packages/storybook-addon/src/node/prerender/collect'),
  async (original) => ({
    ...(await original()),
    hasChromium: vi.fn<() => Promise<boolean>>(async () => false),
  }),
)
vi.mock(
  import('../packages/storybook-addon/src/node/mocks/calls'),
  async (original) => ({
    ...(await original()),
    readMockedNames: async () => ({ components: [], imports: [] }),
  }),
)

// The presets keep their Nuxt in module state: each test starts from fresh modules
let load: ReturnType<
  typeof vi.fn<
    typeof import('../packages/storybook-addon/src/node/load-nuxt').loadNuxtViteConfig
  >
>
let preset: typeof import('../packages/storybook-addon/src/preset')

const CONFIG_DIR = '/app/.storybook'

function options(
  configType: 'DEVELOPMENT' | 'PRODUCTION' | undefined,
  server?: boolean | object,
) {
  return {
    configDir: CONFIG_DIR,
    configType,
    presets: {
      apply: async (name: string) =>
        name === 'framework'
          ? { name: '@storybook-vue/nuxt', options: { server } }
          : undefined,
    },
    presetsList: [],
  } as never
}

function loaded(
  server?: Partial<NuxtServer>,
  more: Partial<LoadedNuxt> = {},
): LoadedNuxt {
  return {
    components: [],
    imports: [],
    nitro: {
      options: {
        baseURL: '/',
        devHandlers: [],
        handlers: [],
        publicAssets: [],
      },
      scannedHandlers: [],
    },
    nuxt: {
      options: { alias: {}, app: { baseURL: '/' }, buildDir: '/app/.nuxt' },
    } as unknown as Nuxt,
    server: server as NuxtServer | undefined,
    serverComponentRuntime: '',
    unimport: {} as LoadedNuxt['unimport'],
    viteConfig: {},
    ...more,
  } as LoadedNuxt
}

async function runViteFinal(
  storybookOptions = options('DEVELOPMENT'),
  root = '/app',
) {
  await preset.viteFinal!({ root }, storybookOptions)
}

beforeEach(async () => {
  vi.resetModules()
  const loadNuxt =
    await import('../packages/storybook-addon/src/node/load-nuxt')
  load = vi.mocked(loadNuxt.loadNuxtViteConfig)
  load.mockImplementation(async () => loaded())
  preset = await import('../packages/storybook-addon/src/preset')
})

describe('the Nuxt the presets load', () => {
  it('loads Nuxt again on each viteFinal, after the one staticDirs started', async () => {
    await preset.staticDirs!([], options('DEVELOPMENT'))
    await runViteFinal()
    await preset.experimental_importParsers([], options('DEVELOPMENT'))
    await runViteFinal()

    expect(load).toHaveBeenCalledTimes(2)
  })

  it('takes over the Nuxt staticDirs started, whatever the path separators', async () => {
    await preset.staticDirs!([], options('DEVELOPMENT'))
    await runViteFinal(options('DEVELOPMENT'), String.raw`\app`)

    expect(load).toHaveBeenCalledOnce()
  })

  it('loads Nuxt again when viteFinal has another root', async () => {
    const closeIfIdle = vi.fn<() => Promise<void>>(async () => {})
    load.mockImplementationOnce(async () => loaded({ closeIfIdle }))
    await preset.staticDirs!([], options('DEVELOPMENT'))
    await runViteFinal(options('DEVELOPMENT'), '/elsewhere')

    expect(load).toHaveBeenLastCalledWith('/elsewhere', true, undefined, 'dev')
    expect(closeIfIdle).toHaveBeenCalledOnce()
  })

  it('closes the kept-alive Nuxt a newer viteFinal replaces', async () => {
    const closeIfIdle = vi.fn<() => Promise<void>>(async () => {})
    load.mockImplementationOnce(async () => loaded({ closeIfIdle }))
    await runViteFinal(options('DEVELOPMENT', true))
    await runViteFinal(options('DEVELOPMENT', true))

    await vi.waitFor(() => expect(closeIfIdle).toHaveBeenCalledOnce())
    expect(load.mock.calls.map((call) => call[3])).toStrictEqual(['dev', 'dev'])
  })

  it('tries a failed load again', async () => {
    load.mockRejectedValueOnce(new Error('broken nuxt.config'))
    await expect(
      preset.staticDirs!([], options('DEVELOPMENT', false)),
    ).rejects.toThrow('broken nuxt.config')
    await runViteFinal(options('DEVELOPMENT', false))

    expect(load).toHaveBeenCalledTimes(2)
  })

  it('prerenders in production builds only', async () => {
    await runViteFinal(options('PRODUCTION', true))
    await runViteFinal(options(undefined, true))

    expect(load.mock.calls.map((call) => call[3])).toStrictEqual([
      'prerender',
      undefined,
    ])
  })

  it('runs the Nuxt server by default, and not with false', async () => {
    await runViteFinal(options('DEVELOPMENT'))
    await runViteFinal(options('DEVELOPMENT', false))
    await runViteFinal(options('PRODUCTION', false))

    expect(load.mock.calls.map((call) => call[3])).toStrictEqual([
      'dev',
      undefined,
      undefined,
    ])
  })

  it('builds without the prerender, by default, without Chromium', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    await runViteFinal(options('PRODUCTION'))
    await runViteFinal(options('PRODUCTION', {}))

    // No `ipxStatic` for `@nuxt/image` either
    expect(load.mock.calls.map((call) => call[3])).toStrictEqual([
      undefined,
      undefined,
    ])
    expect(info).toHaveBeenCalledWith(
      expect.stringMatching(
        /^\[nuxt-storybook\] The server routes of the stories are not prerendered.*server: false/,
      ),
    )
    info.mockRestore()
  })

  it('prerenders without Chromium when asked, to fail on it', async () => {
    await runViteFinal(options('PRODUCTION', true))
    await runViteFinal(options('PRODUCTION', { prerender: {} }))

    expect(load.mock.calls.map((call) => call[3])).toStrictEqual([
      'prerender',
      'prerender',
    ])
  })

  it('starts `storybook dev` without the Nuxt server it could not start', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    load.mockRejectedValueOnce(new Error('NUXT_SECRET is missing'))
    await runViteFinal(options('DEVELOPMENT'))

    expect(load.mock.calls.map((call) => call[3])).toStrictEqual([
      'dev',
      undefined,
    ])
    expect(warn).toHaveBeenCalledWith(
      expect.stringMatching(
        /^\[nuxt-storybook\] The Nuxt server could not start/,
      ),
      new Error('NUXT_SECRET is missing'),
    )
    warn.mockRestore()
  })

  it('prerenders nothing, nor names a manifest, for an app without server routes', async () => {
    const { mergeViteConfig } =
      await import('../packages/storybook-addon/src/node/vite-config')
    load.mockImplementationOnce(async () =>
      loaded(undefined, { serverMode: 'prerender' }),
    )
    await runViteFinal(options('PRODUCTION', true))
    load.mockImplementationOnce(async () => {
      const withRoutes = loaded(undefined, { serverMode: 'prerender' })
      withRoutes.nitro!.scannedHandlers.push({ route: '/api/users' })
      return withRoutes
    })
    await runViteFinal(options('PRODUCTION', true))

    expect(
      vi.mocked(mergeViteConfig).mock.calls.map((call) => call[3]),
    ).toStrictEqual([undefined, 'nuxt-server-routes.json'])
  })
})
