import { resolve } from 'pathe'
import type { Plugin } from 'vite'

/**
 * Prerenders the server routes the stories use, once the preview bundle is written: Storybook
 * builds the preview last, so its `iframe.html` and stories can run from the output.
 */
export function prerenderServerRoutesPlugin(
  prerender: (outDir: string) => Promise<void>,
): Plugin {
  let outDir: string | undefined
  let written = false
  let prerendered = false
  return {
    apply: 'build',
    async closeBundle() {
      // Not after a failed build, and once for all the environments
      if (!outDir || !written || prerendered) {
        return
      }
      prerendered = true
      await prerender(outDir)
    },
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    name: 'nuxt-storybook:prerender-server-routes',
    writeBundle() {
      written = true
    },
  }
}
