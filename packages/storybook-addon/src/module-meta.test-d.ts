import { defineNuxtModule } from '@nuxt/kit'
import type { ModuleMeta } from '@nuxt/schema'
import type {} from './index'

describe('moduleMeta', () => {
  it('types the storybook flag', () => {
    expectTypeOf<ModuleMeta>()
      .toHaveProperty('storybook')
      .toEqualTypeOf<boolean | undefined>()

    defineNuxtModule({ meta: { name: 'analytics', storybook: false } })
    // @ts-expect-error - the flag is a boolean
    defineNuxtModule({ meta: { name: 'analytics', storybook: 'no' } })
  })
})
