import { defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: {
    configKey: 'storybookDisabledConfigKey',
    name: 'storybook-disabled-config-key-module',
  },
  setup(_options, nuxt) {
    nuxt.options.runtimeConfig.disabledByConfigKey = true
  },
})
