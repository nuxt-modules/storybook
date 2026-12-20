import type { RuntimeConfig } from '@nuxt/schema'
import { createUnplugin } from 'unplugin'

export interface PreviewOptions {
  runtimeConfig: Pick<RuntimeConfig, 'app' | 'public'>
  /** The manifest of the prerendered server routes, in a static Storybook. */
  serverRoutesManifest?: string
}

const VIRTUAL_ID = 'virtual:nuxt-storybook/options'

export const previewOptionsPlugin = (options: PreviewOptions) =>
  createUnplugin(() => ({
    load(id) {
      if (id === VIRTUAL_ID) {
        return [
          `export const runtimeConfig = ${JSON.stringify(options.runtimeConfig)}`,
          `export const serverRoutesManifest = ${JSON.stringify(options.serverRoutesManifest)}`,
        ].join('\n')
      }
    },
    name: 'nuxt-storybook-preview-options',
    resolveId(id) {
      if (id === VIRTUAL_ID) {
        return id
      }
    },
  }))
