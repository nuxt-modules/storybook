<script setup lang="ts">
import { expect, fn } from 'storybook/test'
import preview from '../.storybook/preview'
import MyButton from './MyButton.vue'

const { Story } = preview.meta({
  title: 'VueCsf/Basic',
  component: MyButton,
  tags: ['autodocs'],
  args: { label: 'Button', onClick: fn() },
})
const click = async ({ args, canvas, userEvent }: any) => {
  await userEvent.click(canvas.getByRole('button'))
  await expect(args.onClick).toHaveBeenCalledOnce()
}
</script>

<template>
  <!-- A plain story. -->
  <Story name="Primary" :args="{ primary: true }" />
  <Story name="Slot">Slot text</Story>
  <Story name="Click" :play="click" />
</template>
