export * from '@storybook/vue3-vite'
export { definePreview } from './define-preview'
// Also adds the `Story` and `Template` types to `preview.meta()`
export type {
  Args as VueCsfArgs,
  StoriesReadInfo,
  StoryContext as VueCsfStoryContext,
} from '@storybook/addon-vue-csf'
export type { NuxtTypes } from './define-preview'
export { mockComponent } from './runtime/mocks/mock-component'
export type { MockableComponent } from './runtime/mocks/mock-component'
export { mockNuxtImport } from './runtime/mocks/mock-nuxt-import'
export type { MockableImport } from './runtime/mocks/mock-nuxt-import'
export { registerEndpoint } from './runtime/endpoints/registry'
export type {
  Endpoint,
  EndpointHandler,
  EndpointOptions,
  EndpointStory,
} from './runtime/endpoints/registry'
export { navigation } from './runtime/app/navigation'
export type {
  Meta,
  NuxtParameters,
  Preview,
  StoryFn,
  StoryObj,
  StorybookConfig,
} from './types.d'

declare module 'nuxt/app' {
  interface PluginEnvContext {
    /**
     * Runs the plugin when rendering stories in Storybook.
     *
     * @default true
     */
    storybook?: boolean
  }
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
