<script lang="ts">
import { mockNuxtImport } from '@storybook-vue/nuxt'

// For every story
const useGreeting = mockNuxtImport(
  'useGreeting',
  () => (name: string) => `Bonjour ${name}`,
)
</script>

<script setup lang="ts">
import type { VueCsfStoryContext } from '@storybook-vue/nuxt'
import { expect } from 'storybook/test'
import preview from '../.storybook/preview'
import MyNuxtGreeting from './MyNuxtGreeting.vue'

const { Story } = preview.meta({
  title: 'VueCsf/Mock',
  component: MyNuxtGreeting,
  args: { name: 'Nuxt' },
})

type Context = VueCsfStoryContext<typeof Story>

const sayBonjour = async ({ canvas }: Context) => {
  await expect(canvas.getByText('Bonjour Nuxt')).toBeVisible()
  await expect(useGreeting).toHaveBeenCalledWith('Nuxt')
}

// For one story
const mockHallo = () => {
  mockNuxtImport('useGreeting', () => (name: string) => `Hallo ${name}`)
}

// Still works after an `await`
const configure = async () => {
  await Promise.resolve()
  useGreeting.mockReturnValue('Configured')
}
</script>

<template>
  <Story name="Mocked" :play="sayBonjour" />
  <Story
    name="Mocked in hook"
    :before-each="mockHallo"
    :play="
      async ({ canvas }) => {
        await expect(canvas.getByText('Hallo Nuxt')).toBeVisible()
      }
    "
  />
  <Story
    name="Configured"
    :before-each="configure"
    :play="
      async ({ canvas }) => {
        await expect(canvas.getByText('Configured')).toBeVisible()
      }
    "
  />
</template>
