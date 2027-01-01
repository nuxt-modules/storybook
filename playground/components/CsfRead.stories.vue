<script lang="ts">
import { expect } from 'storybook/test'
import { mockNuxtImport } from '@storybook-vue/nuxt'

mockNuxtImport('useGreeting', () => () => 'mocked for the file')

// What each run of the script saw
const seen: string[] = ((globalThis as { __csfRead?: string[] }).__csfRead ??=
  [])

async function sameInRead() {
  await expect(seen.length).toBeGreaterThan(1)
  await expect(new Set(seen)).toEqual(new Set(['/read-me mocked for the file']))
}
</script>

<script setup lang="ts">
import preview from '../.storybook/preview'
import MyButton from './MyButton.vue'

const { Story } = preview.meta({
  title: 'VueCsf/Read',
  component: MyButton,
  args: { label: 'x' },
  parameters: { nuxt: { route: '/read-me' } },
})
seen.push(`${useRoute().path} ${useGreeting()}`)
</script>

<template>
  <Story name="Read" :play="sameInRead" />
</template>
