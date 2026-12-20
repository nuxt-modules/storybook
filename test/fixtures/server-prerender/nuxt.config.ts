// A deploy preset `@nuxt/image` resolves no image provider for: the app picks the static IPX for its static Storybook
const nuxtConfig = {
  compatibilityDate: '2024-11-01',
  image: {
    provider:
      process.env.STORYBOOK && process.env.NODE_ENV === 'production'
        ? 'ipxStatic'
        : undefined,
  },
  modules: ['@nuxt/image'],
  nitro: { preset: 'cloudflare_module' },
}

export default nuxtConfig
