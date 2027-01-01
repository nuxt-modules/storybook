import { normalize } from 'pathe'
import type { Plugin } from 'vite'
import { VUE_STORY_FILE_RE, hasFileCall, storyImportPath } from '../mocks/calls'
import type { ComponentResolver } from '../mocks/calls'
import { transformVueStoryFile } from '../mocks/vue-sfc-tools'

/** Handles mocks and story hooks in `.stories.vue` files */
export function vueNativeCsfPlugin(
  resolveComponent?: ComponentResolver,
  hooks?: string[],
): Plugin {
  let generation = 0

  return {
    enforce: 'pre',
    name: 'nuxt-storybook-vue-native-csf',
    transform: {
      // Before `@storybook/addon-vue-csf` changes the source
      order: 'pre',
      filter: { id: VUE_STORY_FILE_RE },
      handler(code, id) {
        if (!hasFileCall(code)) {
          return
        }
        const file = normalize(id)
        return transformVueStoryFile(code, {
          file,
          generation: ++generation,
          hooks,
          importPath: storyImportPath(file),
          resolveComponent,
        })
      },
    },
  }
}
