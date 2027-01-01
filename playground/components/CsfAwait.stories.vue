<script lang="ts">
import { mockNuxtImport } from '@storybook-vue/nuxt'

const useGreeting = mockNuxtImport(
  'useGreeting',
  () => (name: string) => `Bonjour ${name}`,
)
</script>

<script setup lang="ts">
import preview from '../.storybook/preview'
import MyNuxtGreeting from './MyNuxtGreeting.vue'

const { Story } = preview.meta({
  title: 'VueCsf/Await',
  component: MyNuxtGreeting,
  tags: ['autodocs'],
  args: { name: 'Nuxt' },
})

const expression = async () => {
  await Promise.resolve()
  useGreeting.mockReturnValue('From an expression')
}

const tick = () => Promise.resolve()

async function declaration() {
  await Promise.resolve()
  useGreeting.mockReturnValue('From a declaration')
}
</script>

<template>
  <Story name="Expression" :before-each="expression" />
  <Story name="Declaration" :before-each="declaration" />
  <Story
    name="Inline"
    :before-each="
      async () => {
        await tick()
        useGreeting.mockReturnValue('From the template')
      }
    "
  />
</template>
