<script setup lang="ts">
import preview from '../.storybook/preview'
import MyButton from './MyButton.vue'

const { Story } = preview.meta({
  title: 'VueCsf/Nuxt',
  component: MyButton,
  args: { label: 'x' },
  parameters: { nuxt: { route: '/hello' } },
})
const route = useRoute()
const count = useState('count', () => 5)
</script>

<template>
  <Story name="Auto" as-child>
    <p data-testid="out">{{ route.path }} {{ count }}</p>
    <MyNuxtGreeting name="AutoComponent" />
  </Story>
</template>
