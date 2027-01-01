// Must be first
import './runtime/app/fetch'
import './runtime/app/runtime-config'
// ---
import './runtime/endpoints/fetch'
import { setup } from '@storybook/vue3-vite'
import { h, resolveComponent } from 'vue'
import type { Decorator, StoryContext } from '@storybook/vue3'
import type { StoriesReadInfo } from '@storybook/addon-vue-csf'
import { beginStoryEndpoints } from './runtime/endpoints/registry'
import { beginStoryMocks } from './runtime/mocks/registry'
import { guardNavigateTo, navigation } from './runtime/app/navigation'
import { createReadNuxtApp, createStoryNuxtApp } from './runtime/app/nuxt-app'
import { NuxtStorybookRoot } from './runtime/app/nuxt-root'
import { beginStorySpies } from './runtime/mocks/story-spies'
import type { NuxtParameters } from './types'

// readinfo comes from @storybook/addon-vue-csf
setup(async (vueApp, storyContext, readInfo?: StoriesReadInfo) => {
  if (!storyContext?.canvasElement) {
    // no story yet which means we are listing stories
    if (!readInfo) {
      throw new Error(
        '[nuxt-storybook] Storybook did not provide a story context',
      )
    }
    await createReadNuxtApp(
      vueApp,
      nuxtParameters(readInfo),
      // Same key as the stories of the file
      (readInfo.parameters.fileName as string | undefined) ??
        readInfo.fileName ??
        '',
    )
    return
  }

  await createStoryNuxtApp(
    vueApp,
    storyContext.canvasElement,
    nuxtParameters(storyContext),
    storyContext.parameters.fileName,
    storyContext.id,
  )
})

export const decorators: Decorator[] = [
  () => ({
    setup: () => () =>
      h(NuxtStorybookRoot, null, {
        default: () => h(resolveComponent('story')),
      }),
  }),
]

export const loaders = [
  async (context: StoryContext) => {
    beginStoryEndpoints(context)
    await beginStoryMocks(
      context.canvasElement,
      context.parameters.fileName,
      nuxtParameters(context).navigation ? {} : { navigateTo: guardNavigateTo },
    )
  },
]

export const beforeEach = (context: StoryContext) => {
  navigation.mockClear()
  return beginStorySpies(context.canvasElement)
}

function nuxtParameters({
  parameters,
}: Pick<StoryContext, 'parameters'>): NuxtParameters {
  return (parameters.nuxt ?? {}) as NuxtParameters
}
