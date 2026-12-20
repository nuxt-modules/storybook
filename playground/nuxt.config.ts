import { defineNuxtModule } from 'nuxt/kit'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr', 'ar'],
  },
  modules: [
    // Built package, not the raw source: embedded startup hangs when the
    // Module is loaded through jiti's TS transform. Needs `pnpm build` first.
    '@nuxtjs/storybook',
    '@nuxt/test-utils/module',
    '@nuxt/image',
    '@nuxtjs/i18n',
    defineNuxtModule({
      meta: { storybook: false },
      setup(_options, nuxt) {
        nuxt.options.runtimeConfig.inlineAnalytics = true
      },
    }),
  ],
  runtimeConfig: {
    public: { apiBase: 'https://api.example.com' },
  },
  storybook: {
    // Very verbose logs for debugging
    logLevel: Number.POSITIVE_INFINITY,
  },
})
