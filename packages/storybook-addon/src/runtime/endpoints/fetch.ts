import type { NuxtApp } from 'nuxt/app'
import { createEndpointApp } from './app'
import type { EndpointApp } from './registry'
import { REQUEST_APP, createEndpointFetch, requestRegistries } from './registry'
import { storyOf } from '../app/nuxt-app'
import { isStoryContextAmbiguous, resolveStoryNuxtApp } from '../story/context'
import { serverRoutesManifest } from 'virtual:nuxt-storybook/options'

type AppRequestInit = RequestInit & { [REQUEST_APP]?: NuxtApp }

let endpointApp: Promise<EndpointApp> | undefined

const networkFetch = globalThis.fetch.bind(globalThis)

globalThis.fetch = createEndpointFetch(
  serverRoutesManifest ? prerenderedFetch(serverRoutesManifest) : networkFetch,
  () => (endpointApp ??= import('h3').then(createEndpointApp)),
  (input, init?: AppRequestInit) =>
    requestRegistries(input, (call) =>
      storyOf(init?.[REQUEST_APP] ?? resolveStoryNuxtApp(call)),
    ),
)

// `$fetch` runs it synchronously, while the calling story's Nuxt context is current
globalThis.$fetch = globalThis.$fetch.create({
  onRequest({ options }) {
    if (!(REQUEST_APP in options) && !isStoryContextAmbiguous()) {
      Object.assign(options, { [REQUEST_APP]: resolveStoryNuxtApp('$fetch') })
    }
  },
})

// A static Storybook answers the fetch of its prerendered server routes from the manifest next to the preview, on a subpath too
function prerenderedFetch(manifest: string): typeof fetch {
  const fetchRoute = import('./prerendered').then(({ withPrerenderedRoutes }) =>
    withPrerenderedRoutes(networkFetch, new URL(manifest, document.baseURI)),
  )
  return async (input, init) => (await fetchRoute)(input, init)
}
