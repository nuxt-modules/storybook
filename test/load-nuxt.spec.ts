import { fileURLToPath } from 'node:url'
import { loadNuxtViteConfig } from '../packages/storybook-addon/src/node/load-nuxt'

const FETCH_TEMPLATE_ID_RE = /[/\\]fetch(?:\.client)?\.mjs$/

const playgroundDir = fileURLToPath(new URL('../playground', import.meta.url))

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
