import { defineMain } from '@storybook-vue/nuxt/node'
import { join } from 'node:path'
import Inspect from 'vite-plugin-inspect'

export default defineMain({
  addons: ['@storybook/addon-docs', '@chromatic-com/storybook'],
  framework: {
    name: '@storybook-vue/nuxt',
    options: {
      docgen: 'vue-component-meta',
      server: {
        // Prerendering runs the stories in Chromium: only for the static Storybook test, which sets it
        prerender: process.env.PLAYGROUND_PRERENDER === 'true',
      },
    },
  },
  stories: [
    '../components/**/*.mdx',
    '../components/**/*.stories.@(js|jsx|ts|tsx|mdx)',
  ],
  viteFinal: (config, { outputDir = 'storybook-static' }) => {
    // For debugging purposes
    // View intermediate state of Vite plugins at http://localhost:6006/__inspect
    config.plugins!.push(
      Inspect({
        build: true,
        // In the output of the build, wherever it goes
        outputDir: join(outputDir, '.vite-inspect'),
      }),
    )
    return config
  },
})
