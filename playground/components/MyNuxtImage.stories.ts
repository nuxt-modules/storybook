import { expect, waitFor, within } from 'storybook/test'

import preview from '../.storybook/preview'
import MyNuxtImage from './MyNuxtImage.vue'

// `/_ipx` answers with the server option: live in `storybook dev`, prerendered in `storybook build`
const meta = preview.meta({
  component: MyNuxtImage,
  // Its images are not prerendered in the static Storybook of Chromatic, where they get a 404
  parameters: { chromatic: { disableSnapshot: true } },
  title: 'Nuxt/Server Image',
})

export const FromIpx = meta.story({
  async play({ canvasElement }) {
    const canvas = within(canvasElement)

    await Promise.all(
      ['image', 'picture'].map(async (name) => {
        const image = await canvas.findByRole<HTMLImageElement>('img', { name })
        await expect(image.getAttribute('src')).toMatch(/^\/_ipx\//)
        await waitFor(() => expect(image.naturalWidth).toBeGreaterThan(0))
      }),
    )
  },
})
