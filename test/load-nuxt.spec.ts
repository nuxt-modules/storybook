import { fileURLToPath } from 'node:url'
import { loadNuxtViteConfig } from '../packages/storybook-addon/src/node/load-nuxt'

const FETCH_TEMPLATE_ID_RE = /[/\\]fetch(?:\.client)?\.mjs$/

const playgroundDir = fileURLToPath(new URL('../playground', import.meta.url))
const disabledModulesFixtureDir = fileURLToPath(
  new URL('./fixtures/disabled-modules', import.meta.url),
)

describe('loadNuxtViteConfig (standalone)', () => {
  it(
    'forces pages mode and installs the memory router options',
    { timeout: 120_000 },
    async () => {
      const { nuxt, viteConfig } = await loadNuxtViteConfig(playgroundDir)

      expect(nuxt.options.pages).toMatchObject({ enabled: true })
      expect(nuxt.options.ssr).toBe(false)
      expect(viteConfig.plugins?.length).toBeGreaterThan(0)

      const [, routerOptions] =
        Object.entries(nuxt.vfs).find(([id]) =>
          id.endsWith('router.options.mjs'),
        ) ?? []
      const imports = routerOptions?.match(/^import .*$/gm) ?? []
      expect(imports.at(-1)).toContain('storybook-addon')
      expect(imports.at(-1)).toContain('runtime/app/router.options')
    },
  )

  it(
    'does not install the disabled modules, nor nuxt test utils',
    { timeout: 120_000 },
    async () => {
      const { nuxt } = await loadNuxtViteConfig(playgroundDir, false, [
        '@nuxtjs/i18n',
      ])

      // oxlint-disable-next-line eslint/no-underscore-dangle - Nuxt's own name for the installed modules
      const installed = nuxt.options._installedModules.map(
        ({ meta }) => meta?.name,
      )
      expect(installed).not.toContain('@nuxtjs/i18n')
      expect(installed).not.toContain('@nuxt/test-utils')
      expect(nuxt.options.modules).not.toContain('@nuxtjs/i18n')
      expect(nuxt.options.modules).not.toContain('@nuxt/test-utils/module')
    },
  )

  it(
    'disables modules installed by other modules',
    { timeout: 120_000 },
    async () => {
      const { nuxt } = await loadNuxtViteConfig(
        disabledModulesFixtureDir,
        false,
        ['storybook-disabled-name', 'storybookDisabledConfigKey'],
      )

      expect(nuxt.options.runtimeConfig.parent).toBe(true)
      expect(nuxt.options.runtimeConfig).not.toHaveProperty('disabledByMeta')
      expect(nuxt.options.runtimeConfig).not.toHaveProperty('disabledByName')
      expect(nuxt.options.runtimeConfig).not.toHaveProperty(
        'disabledByConfigKey',
      )

      // oxlint-disable-next-line eslint/no-underscore-dangle - Nuxt's own name for the installed modules
      const installed = nuxt.options._installedModules
      for (const name of [
        'storybook-disabled-meta',
        'storybook-disabled-name',
        'storybook-disabled-config-key-module',
      ]) {
        expect(
          installed.find(({ meta }) => meta?.name === name)?.meta?.disabled,
        ).toBe(true)
      }
    },
  )

  it(
    'skips the setup of the modules whose meta sets `storybook: false`',
    { timeout: 120_000 },
    async () => {
      const { nuxt } = await loadNuxtViteConfig(playgroundDir)

      // The playground modules flag their setup in the runtime config
      expect(nuxt.options.runtimeConfig).not.toHaveProperty('analytics')
      expect(nuxt.options.runtimeConfig).not.toHaveProperty('inlineAnalytics')
      // Set by the setup of @nuxtjs/i18n
      expect(nuxt.options.runtimeConfig.public).toHaveProperty('i18n')
    },
  )

  it(
    'swaps in a `$fetch` template that does not read the runtime config on import',
    { timeout: 120_000 },
    async () => {
      const { nuxt } = await loadNuxtViteConfig(playgroundDir)

      const templates = Object.entries(nuxt.vfs)
        .filter(([id]) => FETCH_TEMPLATE_ID_RE.test(id))
        .map(([, contents]) => contents)

      expect(templates.length).toBeGreaterThan(0)
      expect(new Set(templates).size).toBe(1)
      expect(templates[0]).toMatchInlineSnapshot(`
        "import { $fetch as _$fetch } from 'ofetch'
        globalThis.$fetch ||= _$fetch.create({ baseURL: '/' })
        export const $fetch = Object.assign((request, options) => globalThis.$fetch(request, options), {
          create: (defaults, globalOptions) => globalThis.$fetch.create(defaults, globalOptions),
          native: (...args) => globalThis.$fetch.native(...args),
          raw: (request, options) => globalThis.$fetch.raw(request, options),
        })
        "
      `)
    },
  )
})
