import { defu } from 'defu'
import { runtimeConfig } from 'virtual:nuxt-storybook/options'

export const DEFAULT_RUNTIME_CONFIG = { app: { baseURL: '/' }, public: {} }

//  https://github.com/nuxt/nuxt/blob/v4.7.1/packages/nuxt/src/runtime/server/renderer/payload.ts#L43-L50
Object.defineProperty((window.__NUXT__ ??= {}), 'config', {
  configurable: true,
  enumerable: false,
  value: defu(runtimeConfig, DEFAULT_RUNTIME_CONFIG),
  writable: true,
})
