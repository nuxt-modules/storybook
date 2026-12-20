import type { Plugin } from 'vite'
import type { NuxtServer } from '../load-nuxt'
import type { NodeMiddleware } from '../server/forward'
import { forwardServerRoutes, toNodeMiddleware } from '../server/forward'
import type { NitroRoutes } from '../server/routes'
import { createRouteMatcher, nitroRoutes } from '../server/routes'

// Past it, the requests go to Nitro, whose dev server reports its own state
const READY_TIMEOUT = 30_000

/** Answers the requests of the stories to the Nuxt server routes with the Nuxt dev server. */
export function serverRoutesPlugin(
  server: NuxtServer,
  routes?: string[],
): Plugin {
  let handler: Promise<NodeMiddleware> | undefined
  let reported = false
  const matches = cachedMatcher(server.nitro, routes)
  return {
    apply: 'serve',
    configureServer(viteServer) {
      // Nuxt closes with the last Vite server forwarding to it
      const release = server.attach()
      const close = viteServer.close.bind(viteServer)
      viteServer.close = async () => {
        await close()
        await release()
      }
      viteServer.middlewares.use(
        forwardServerRoutes({
          handler: () =>
            (handler ??= whenReady(server.ready)
              .then(async () =>
                toNodeMiddleware(server.handler(), await server.nitroDirs()),
              )
              .catch((error: unknown) => {
                handler = undefined
                if (!reported) {
                  reported = true
                  console.error(
                    '[nuxt-storybook] The Nuxt server cannot answer the server routes. Set `server: false` in the framework options to turn it off.',
                    error,
                  )
                }
                throw error
              })),
          matches,
        }),
      )
    },
    name: 'nuxt-storybook:server-routes',
  }
}

function whenReady(ready: Promise<void>): Promise<void> {
  return new Promise<void>((done) => {
    const timer = setTimeout(done, READY_TIMEOUT)
    timer.unref()
    void ready.then(() => {
      clearTimeout(timer)
      done()
    })
  })
}

// Scanned handlers change as files are added under `server/`: the matcher follows the handler lists
function cachedMatcher(
  nitro: NitroRoutes,
  routes: string[] | undefined,
): (path: string) => boolean {
  let key: unknown[] = []
  let matches: (path: string) => boolean = () => false
  return (path) => {
    const lists = [
      nitro.options.handlers,
      nitro.options.devHandlers,
      nitro.options._config?.handlers,
      nitro.scannedHandlers,
    ]
    const current = lists.flatMap((list) => [list, list?.length])
    if (current.some((entry, index) => entry !== key[index])) {
      key = current
      matches = createRouteMatcher(nitroRoutes(nitro, routes))
    }
    return matches(path)
  }
}
