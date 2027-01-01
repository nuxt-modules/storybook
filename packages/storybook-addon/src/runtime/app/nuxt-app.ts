import { defu } from 'defu'
import { addRouteMiddleware, applyPlugins, createNuxtApp } from 'nuxt/app'
// Not exported from `nuxt/app`. It returns the store that `useNuxtApp()` reads:
// Unctx before Nuxt 4.6, `globalThis.__nuxt_app_ctx__` in the browser after it
import { getNuxtAppCtx } from '#app/nuxt'
import { reactive, shallowReactive } from 'vue'
import type { NuxtApp } from 'nuxt/app'
import type { App, InjectionKey } from 'vue'
import { runtimeConfig } from 'virtual:nuxt-storybook/options'
import plugins from '#build/plugins'
import '#build/css'
import { applyStoryMocks, beginStoryMocks } from '../mocks/registry'
import { beginStorySpies } from '../mocks/story-spies'
import { blockRouterNavigation, guardNavigateTo } from './navigation'
import { DEFAULT_RUNTIME_CONFIG } from './runtime-config'
import {
  bootStory,
  mountStory,
  runInStoryContext,
  trackStoryApp,
  unmountStory,
} from '../story/context'
import type { NuxtParameters } from '../../types'

type CreateOptions = Parameters<typeof createNuxtApp>[0]

type Payload = NuxtApp['payload']

export interface StoryApp {
  appId: string
  canvasElement: HTMLElement
  importPath: string
  parameters: NuxtParameters
  storyId: string
}

export const STORY_APP = Symbol(
  'nuxt-storybook:story-app',
) as InjectionKey<StoryApp>

const DEFAULT_APP_ID = 'nuxt-app'

const appIdMap = new WeakMap<HTMLElement, string>()

const storyApps = new WeakMap<NuxtApp, StoryApp>()

function getAppId(canvasElement: HTMLElement): string {
  let appId = appIdMap.get(canvasElement)
  if (!appId) {
    if (canvasElement.id) {
      appId = canvasElement.id
    } else {
      appId = `nuxt-app-${Math.random().toString(36).slice(2, 10)}`
    }
    appIdMap.set(canvasElement, appId)
  }
  return appId
}

export function createStoryNuxtApp(
  vueApp: App,
  canvasElement: HTMLElement,
  parameters: NuxtParameters,
  importPath: string,
  storyId: string,
): Promise<NuxtApp> {
  const story: StoryApp = {
    appId: getAppId(canvasElement),
    canvasElement,
    importPath,
    parameters,
    storyId,
  }
  const booted = bootstrapping.then(() =>
    bootStory(() => bootstrapNuxtApp(vueApp, story)),
  )
  bootstrapping = booted.catch(() => undefined)
  return booted
}

export async function createReadNuxtApp(
  vueApp: App,
  parameters: NuxtParameters,
  importPath: string,
): Promise<NuxtApp> {
  const canvasElement = document.createElement('div')
  const story: StoryApp = {
    appId: getAppId(canvasElement),
    canvasElement,
    importPath,
    parameters: { ...parameters, navigation: false },
    storyId: '',
  }
  const booted = bootstrapping.then(() =>
    bootStory(async () => {
      // No loader runs for it: it gets the mocks and the spies of its file here
      await beginStoryMocks(canvasElement, importPath, {
        navigateTo: guardNavigateTo,
      })
      const endSpies = beginStorySpies(canvasElement, { hidden: true })

      vueApp.onUnmount(endSpies)
      try {
        return await bootstrapNuxtApp(vueApp, story, { mount: false })
      } catch (error) {
        endSpies()
        throw error
      }
    }),
  )
  bootstrapping = booted.catch(() => undefined)
  return booted
}

export function storyOf(nuxt: NuxtApp | undefined): StoryApp | undefined {
  return nuxt && storyApps.get(nuxt)
}

export function disposeStoryNuxtApp(nuxt: NuxtApp): void {
  const story = storyOf(nuxt)
  if (story) {
    unmountStory(story)
  }
  for (const id of [nuxt._id, DEFAULT_APP_ID]) {
    const context = getNuxtAppCtx(id)
    // Stories rendered in the same canvas share an id: a newer one may own it
    if (context.tryUse() === nuxt) {
      context.unset()
    }
  }
}

let bootstrapping: Promise<unknown> = Promise.resolve()

async function bootstrapNuxtApp(
  vueApp: App,
  story: StoryApp,
  { mount = true } = {},
): Promise<NuxtApp> {
  const { appId, parameters } = story

  // Unset the default context to avoid conflicts with other stories rendered in the same canvas
  getNuxtAppCtx(appId).unset()
  const nuxt = createNuxtApp({
    id: appId,
    payload: createStoryPayload(parameters),
    vueApp,
  } as CreateOptions)
  claimDefaultContext(nuxt)
  storyApps.set(nuxt, story)
  trackStoryApp(nuxt, story.canvasElement)
  if (!mount) {
    // The addon unmounts it once the stories are listed
    vueApp.onUnmount(() => disposeStoryNuxtApp(nuxt))
  }
  try {
    await startNuxtApp(vueApp, nuxt, story)
  } catch (error) {
    if (!mount) {
      // Never mounted, so never unmounted
      disposeStoryNuxtApp(nuxt)
    }
    throw error
  }
  if (mount) {
    mountStory(story, nuxt)
  }

  return nuxt
}

async function startNuxtApp(
  vueApp: App,
  nuxt: NuxtApp,
  story: StoryApp,
): Promise<void> {
  const { parameters } = story
  await applyStoryMocks(nuxt, story.canvasElement)

  vueApp.provide(STORY_APP, story)
  reportErrorsToNuxt(vueApp, nuxt)

  await nuxt.runWithContext(() =>
    applyPlugins(
      nuxt,
      plugins.filter((plugin) => plugin.env?.storybook !== false),
    ),
  )

  // @ts-expect-error $router is injected by the router plugin
  nuxt.$router.afterEach(() => nuxt._route.sync?.())
  await nuxt.hooks.callHook('app:created', nuxt.vueApp)

  if (!parameters.navigation) {
    await nuxt.runWithContext(() =>
      addRouteMiddleware('storybook-navigation', blockRouterNavigation, {
        global: true,
      }),
    )
  }
  await nuxt.hooks.callHook('app:beforeMount', nuxt.vueApp)
}

function createStoryPayload(parameters: NuxtParameters): Payload {
  const path = parameters.route || '/'
  const payload: Payload = {
    _errors: shallowReactive<Payload['_errors']>({}),
    config: defu(
      parameters.runtimeConfig,
      runtimeConfig,
      DEFAULT_RUNTIME_CONFIG,
    ),
    data: shallowReactive<Payload['data']>({}),
    once: new Set<string>(),
    path: path.includes('?') ? path : `${path}?`,
    serverRendered: false,
    state: reactive<Payload['state']>({}),
  }
  return shallowReactive(payload)
}

function claimDefaultContext(nuxt: NuxtApp) {
  const { runWithContext } = nuxt
  nuxt.runWithContext = (fn) => {
    getNuxtAppCtx(DEFAULT_APP_ID).set(nuxt, true)
    return runInStoryContext(() => runWithContext(fn))
  }
}

function reportErrorsToNuxt(vueApp: App, nuxt: NuxtApp) {
  const showException = vueApp.config.errorHandler
  vueApp.config.errorHandler = (error, instance, info) => {
    void Promise.resolve(nuxt.hooks.callHook('app:error', error)).catch(
      (hookError: unknown) =>
        console.error('[nuxt] Error in `app:error` hook', hookError),
    )
    // Storybook shows the story right after mounting it, which hides the error display of an error thrown while mounting
    queueMicrotask(() => showException?.(error, instance, info))
  }
}
