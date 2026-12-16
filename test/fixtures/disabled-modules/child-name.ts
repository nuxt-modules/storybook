import { defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'storybook-disabled-name' },
  setup(_options, nuxt) {
    nuxt.options.runtimeConfig.disabledByName = true
  },
})
