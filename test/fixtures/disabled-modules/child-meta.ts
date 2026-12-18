import { defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'storybook-disabled-meta', storybook: false },
  setup(_options, nuxt) {
    nuxt.options.runtimeConfig.disabledByMeta = true
  },
})
