import { defineNuxtModule } from 'nuxt/kit'

export default defineNuxtModule({
  meta: { name: 'storybook-parent' },
  moduleDependencies: {
    './child-config-key': {},
    './child-meta': {},
    './child-name': {},
  },
  setup(_options, nuxt) {
    nuxt.options.runtimeConfig.parent = true
  },
})
