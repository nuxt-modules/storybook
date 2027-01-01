import { mockNuxtImport } from '@storybook-vue/nuxt'

import preview from '../.storybook/preview'
import MyNuxtGreeting from './MyNuxtGreeting.vue'

const useGreeting = mockNuxtImport(
  'useGreeting',
  () => (name: string) => `Bonjour ${name}`,
)

const meta = preview.meta({
  args: { name: 'Nuxt' },
  component: MyNuxtGreeting,
  tags: ['autodocs'],
  title: 'Nuxt/Greeting Await',
})

// Hooks given by name keep their story after an `await`
const expression = async () => {
  await Promise.resolve()
  useGreeting.mockReturnValue('From an expression')
}

async function declaration() {
  await Promise.resolve()
  useGreeting.mockReturnValue('From a declaration')
}

export const Expression = meta.story({ beforeEach: expression })

export const Declaration = meta.story({ beforeEach: declaration })
