import { expect, within } from 'storybook/test'

import preview from '../.storybook/preview'
import MyNuxtUsers from './MyNuxtUsers.vue'

// No endpoint registered: the `server` option answers with `server/api/users.get.ts`
const meta = preview.meta({
  component: MyNuxtUsers,
  // Its server route is not prerendered in the static Storybook of Chromatic, where it gets a 404
  parameters: { chromatic: { disableSnapshot: true } },
  title: 'Nuxt/Server Users',
})

export const FromServer = meta.story({
  async play({ canvasElement }) {
    const canvas = within(canvasElement)

    await expect(await canvas.findByText('storybook')).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
})
