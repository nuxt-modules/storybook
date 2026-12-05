import { defineNuxtModule } from 'nuxt/kit'

// Not installed when Storybook loads the app
export default defineNuxtModule({
  meta: { storybook: false },
  setup(_options, nuxt) {
    nuxt.options.runtimeConfig.analytics = true
  },
})
