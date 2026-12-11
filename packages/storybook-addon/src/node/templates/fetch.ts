import type { NuxtTemplate } from '@nuxt/schema'

/** `#build/fetch` in the browser: `fetch.client.mjs` since Nuxt 4.7, `fetch.mjs` before. */
const FETCH_TEMPLATE_RE = /^fetch(?:\.client)?\.mjs$/

/**
 * Nuxt's version reads the runtime config on import, before any story created its Nuxt app.
 * Its `$fetch` defers to the global at call time, so it goes through the endpoints' `$fetch`.
 */
const FETCH_TEMPLATE = `import { $fetch as _$fetch } from 'ofetch'
globalThis.$fetch ||= _$fetch.create({ baseURL: '/' })
export const $fetch = Object.assign((request, options) => globalThis.$fetch(request, options), {
  create: (defaults, globalOptions) => globalThis.$fetch.create(defaults, globalOptions),
  native: (...args) => globalThis.$fetch.native(...args),
  raw: (request, options) => globalThis.$fetch.raw(request, options),
})
`

/** Swaps Nuxt's `#build/fetch` templates for the Storybook one. */
export function replaceFetchTemplates(templates: NuxtTemplate[]): void {
  for (const template of templates) {
    if (template.filename && FETCH_TEMPLATE_RE.test(template.filename)) {
      template.getContents = () => FETCH_TEMPLATE
    }
  }
}
