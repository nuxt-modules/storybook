<script lang="ts">
import {
  mockComponent,
  mockNuxtImport,
  registerEndpoint,
} from '@storybook-vue/nuxt'

registerEndpoint('/api/users', () => ['Alice', 'Bob'])
mockComponent('MyButton', () => import('./MyNuxtAvatar.mock.vue'))
</script>

<script setup lang="ts">
import type { VueCsfStoryContext } from '@storybook-vue/nuxt'
import { expect } from 'storybook/test'
import preview from '../.storybook/preview'
import MyNuxtUsers from './MyNuxtUsers.vue'

const { Story } = preview.meta({
  title: 'VueCsf/Endpoint',
  component: MyNuxtUsers,
  // For every story
  beforeEach() {
    mockNuxtImport('useGreeting', () => () => 'unused')
  },
})

type Context = VueCsfStoryContext<typeof Story>

const eve = (context: Context) => {
  registerEndpoint(context, '/api/users', () => ['Eve'])
}
</script>

<template>
  <Story
    name="From file"
    :play="
      async ({ canvas }) => {
        await expect(await canvas.findByText('Bob')).toBeVisible()
      }
    "
  />
  <Story
    name="Registered"
    :before-each="eve"
    :play="
      async ({ canvas }) => {
        await expect(await canvas.findByText('Eve')).toBeVisible()
      }
    "
  />
</template>
