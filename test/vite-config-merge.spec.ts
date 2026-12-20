import { resolve } from 'pathe'
import type { Nuxt } from '@nuxt/schema'
import type { PluginOption, UserConfig as ViteConfig } from 'vite'
import { distDir, servableDirs } from '../packages/storybook-addon/src/dirs'
import { h3AliasPlugin } from '../packages/storybook-addon/src/node/plugins/h3-alias'
import { mergeViteConfig } from '../packages/storybook-addon/src/node/vite-config'

function mockNuxt(): Nuxt {
  return {
    options: {
      dev: false,
      modulesDir: [resolve(process.cwd(), 'node_modules')],
      rootDir: process.cwd(),
      runtimeConfig: { app: {} },
    },
  } as unknown as Nuxt
}

function appConfig(): ViteConfig {
  return {
    optimizeDeps: { exclude: ['vue'], include: ['vue', 'pinia'] },
    plugins: [{ name: 'vite:vue' }],
  }
}

function pluginNames(plugins: PluginOption[] = []): unknown[] {
  return plugins.map((plugin) =>
    Array.isArray(plugin)
      ? pluginNames(plugin)
      : plugin && 'name' in plugin
        ? plugin.name
        : plugin,
  )
}

describe(mergeViteConfig, () => {
  it('leaves the app config untouched', async () => {
    const nuxtConfig = appConfig()
    await mergeViteConfig({}, nuxtConfig, mockNuxt())

    expect(nuxtConfig).toMatchInlineSnapshot(`
      {
        "optimizeDeps": {
          "exclude": [
            "vue",
          ],
          "include": [
            "vue",
            "pinia",
          ],
        },
        "plugins": [
          {
            "name": "vite:vue",
          },
        ],
      }
    `)
  })

  it('drops included deps that nuxt excludes, and disables discovery', async () => {
    const merged = await mergeViteConfig({}, appConfig(), mockNuxt())

    expect(merged.optimizeDeps).toMatchInlineSnapshot(`
      {
        "exclude": [
          "vue",
        ],
        "include": [
          "pinia",
          "@nuxtjs/storybook > @storybook-vue/nuxt > @storybook/vue3 > lodash/kebabCase",
        ],
        "noDiscovery": true,
      }
    `)
  })

  it('drops the nitro and host-only plugins, nested ones included', async () => {
    const nuxtConfig: ViteConfig = {
      plugins: [
        { name: 'nuxt:dev-server' },
        { name: 'nuxt-storybook:nuxt-dev-server' },
        { name: 'nuxt:nitro:config' },
        [
          { name: 'nitro:env' },
          { name: 'nitro:main' },
          [{ name: 'nitro:init' }],
        ],
        { name: 'vite:vue' },
      ],
    }
    const merged = await mergeViteConfig({}, nuxtConfig, mockNuxt())

    expect(pluginNames(merged.plugins)).toMatchInlineSnapshot(`
      [
        "nuxt:nitro:config",
        [
          [],
        ],
        "vite:vue",
        "replace",
        "nuxt-storybook-preview-options",
        "nuxt-storybook:h3-alias",
      ]
    `)
  })

  it.each([
    {
      dev: false,
      expected: { manifest: 'manifest.json', rolldownOptions: {} },
      name: 'build drops the input and outDir nuxt pins per environment',
    },
    {
      dev: true,
      expected: {
        manifest: 'manifest.json',
        outDir: '.nuxt/dist/client',
        rolldownOptions: { input: { entry: 'entry.js' } },
      },
      name: 'dev keeps them',
    },
  ])('$name', async ({ dev, expected }) => {
    const nuxtConfig: ViteConfig = {
      environments: {
        client: {
          build: {
            manifest: 'manifest.json',
            outDir: '.nuxt/dist/client',
            rolldownOptions: { input: { entry: 'entry.js' } },
          },
        },
      },
    }
    const nuxt = mockNuxt()
    nuxt.options.dev = dev
    const merged = await mergeViteConfig({}, nuxtConfig, nuxt)

    expect(merged.environments?.client?.build).toEqual(expected)
  })

  it('replaces the nuxt vue plugin instead of appending a second one', async () => {
    const merged = await mergeViteConfig({}, appConfig(), mockNuxt())

    const vuePlugins = (merged.plugins ?? []).filter(
      (plugin) => plugin && 'name' in plugin && plugin.name === 'vite:vue',
    )
    expect(vuePlugins).toHaveLength(1)
  })

  it('exposes only the app and public runtime config to the preview', async () => {
    const nuxt = mockNuxt()
    nuxt.options.runtimeConfig.appSecret = 'secret'
    nuxt.options.runtimeConfig.public = { apiBase: '/api' }
    const merged = await mergeViteConfig({}, appConfig(), nuxt)

    const plugin = merged.plugins?.find(
      (plugin) =>
        plugin &&
        'name' in plugin &&
        plugin.name === 'nuxt-storybook-preview-options',
    )
    const load = plugin && 'load' in plugin ? plugin.load : undefined
    const code =
      typeof load === 'function'
        ? await load.call({}, 'virtual:nuxt-storybook/options')
        : undefined

    expect(code).toMatchInlineSnapshot(
      `
      "export const runtimeConfig = {"app":{},"public":{"apiBase":"/api"}}
      export const serverRoutesManifest = undefined"
    `,
    )
  })

  it('names the manifest of the prerendered server routes to a static preview only', async () => {
    const optionsOf = async (manifest?: string) => {
      const merged = await mergeViteConfig(
        {},
        appConfig(),
        mockNuxt(),
        manifest,
      )
      const plugin = merged.plugins?.find(
        (plugin) =>
          plugin &&
          'name' in plugin &&
          plugin.name === 'nuxt-storybook-preview-options',
      )
      const load = plugin && 'load' in plugin ? plugin.load : undefined
      const code =
        typeof load === 'function'
          ? await load.call({}, 'virtual:nuxt-storybook/options')
          : undefined
      return typeof code === 'string' ? code : ''
    }

    expect(await optionsOf()).toContain(
      'export const serverRoutesManifest = undefined',
    )
    expect(await optionsOf('nuxt-server-routes.json')).toContain(
      'export const serverRoutesManifest = "nuxt-server-routes.json"',
    )
  })

  it('does not expose NUXT_ env variables to the preview', async () => {
    const merged = await mergeViteConfig({}, appConfig(), mockNuxt())

    expect(merged.envPrefix).toBeUndefined()
  })

  it('keeps the nuxt fs allow list and the default CORS policy', async () => {
    const nuxtConfig: ViteConfig = { server: { fs: { allow: ['/workspace'] } } }
    const merged = await mergeViteConfig({}, nuxtConfig, mockNuxt())

    expect(merged.server?.cors).toBeUndefined()
    expect(merged.server?.fs?.allow).toEqual(['/workspace', ...servableDirs])
  })
})

describe(h3AliasPlugin, () => {
  it.each([
    {
      name: 'project code gets the project h3',
      id: 'h3',
      importer: '/project/.storybook/preview.ts',
      redirected: true,
    },
    {
      name: 'the addon runtime gets the project h3',
      id: 'h3',
      importer: resolve(distDir, 'runtime/endpoints/fetch.js'),
      redirected: true,
    },
    {
      name: "nuxt 4's nitro-server keeps nitropack's h3",
      id: 'h3',
      importer:
        '/project/node_modules/.pnpm/@nuxt+nitro-server@4.7.1/node_modules/@nuxt/nitro-server/dist/h3.mjs',
      redirected: false,
    },
    {
      name: "nuxt 5's nitro keeps its own h3",
      id: 'h3',
      importer:
        '/project/node_modules/.pnpm/nitro@3.0.0/node_modules/nitro/lib/h3.mjs',
      redirected: false,
    },
    {
      name: 'windows paths are matched too',
      id: 'h3',
      importer: 'C:\\project\\node_modules\\nitro\\lib\\h3.mjs',
      redirected: false,
    },
    {
      name: 'other ids are left alone',
      id: 'h3-next',
      importer: '/project/.storybook/preview.ts',
      redirected: false,
    },
  ])('$name', async ({ id, importer, redirected }) => {
    const plugin = h3AliasPlugin(mockNuxt())
    const resolveId = plugin.resolveId as (
      this: unknown,
      id: string,
      importer: string,
      options: object,
    ) => Promise<{ id: string } | undefined> | undefined
    const context = { resolve: async (path: string) => ({ id: path }) }

    const resolved = await resolveId.call(context, id, importer, {})

    expect(resolved?.id.endsWith('/node_modules/h3') ?? false).toBe(redirected)
  })
})
