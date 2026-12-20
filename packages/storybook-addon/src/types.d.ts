import type { Endpoint } from './runtime/endpoints/registry'
import type { StorybookConfig as StorybookConfigBase } from 'storybook/internal/types'
import type {
  Args,
  FrameworkOptions as FrameworkOptionsVue,
  Meta as MetaVue,
  Preview as PreviewVue,
  StoryFn as StoryFnVue,
  StoryObj as StoryObjVue,
} from '@storybook/vue3-vite'
import type { NuxtPayload } from 'nuxt/app'
import type {
  BuilderOptions as BuilderOptionsVite,
  StorybookConfigVite,
} from '@storybook/builder-vite'

declare let STORYBOOK_VUE_GLOBAL_PLUGINS: string[]
declare let STORYBOOK_VUE_GLOBAL_MIXINS: string[]

type FrameworkName = '@storybook-vue/nuxt'
type BuilderName = '@storybook/builder-vite'

type BuilderOptions = BuilderOptionsVite & {
  outputDir?: string
}

export interface FrameworkOptions extends FrameworkOptionsVue {
  /**
   * Nuxt modules that should be disabled in Storybook.
   */
  disabledModules?: string[]

  /**
   * Answers the requests of the stories to the server routes of the Nuxt app, such as
   * `server/api` handlers or the `/_ipx` images of `@nuxt/image`, with its Nitro server.
   * In `storybook dev`, the Nuxt dev server runs along Storybook; `storybook build` prerenders the
   * routes the stories request. Endpoints registered with `registerEndpoint` still answer first.
   *
   * @default true
   * @remarks `false` turns it off: no Nuxt dev server, no prerender.
   */
  server?: boolean | ServerOptions

  /**
   * The annotations of a story or a meta running story code, in the story
   * files calling a mock function. They run in the context of their story,
   * so the spies they use and the mocks they register are the ones of their story.
   *
   * @default ['afterEach', 'beforeEach', 'loaders', 'play']
   */
  storyHooks?: string[]
}

export interface ServerOptions {
  /**
   * Prerenders the server routes the stories request into the static Storybook, in `storybook build`.
   * The built stories run in Chromium with Playwright, where the server routes are not answered yet:
   * the routes the stories request only after such a response, along with any other, go in `routes`.
   * Left out, the build skips it when Chromium is missing; set here or with `server: true`, a missing
   * Chromium fails the build.
   *
   * @default true
   * @remarks `false` builds the static Storybook without its server routes, and without Playwright.
   */
  prerender?: boolean | { routes?: string[] }

  /**
   * Route patterns, relative to the app base URL, forwarded to the Nuxt server, in place of the
   * routes of its server handlers. They follow the Nitro syntax, such as `/api/users/:id` or `/_ipx/**`.
   */
  routes?: string[]
}

interface StorybookConfigFramework {
  framework: FrameworkName | { name: FrameworkName; options: FrameworkOptions }
  core?: Omit<StorybookConfigBase['core'], 'builder'> & {
    builder?:
      | BuilderName
      | {
          name: BuilderName
          options?: BuilderOptions
        }
  }
}

export interface NuxtParameters {
  /**
   * Endpoints answered from inside the preview for this story, keyed by URL.
   */
  endpoints?: Record<string, Endpoint>

  /**
   * Lets the story navigate away from its route, in the router or to another site.
   *
   * @default false
   * @remarks `false` keeps the story where it is and reports each attempt to the `navigation` spy.
   */
  navigation?: boolean

  /**
   * Route the story's Nuxt app starts on.
   *
   * @default '/'
   */
  route?: string

  /**
   * Values merged into the app's runtime config before the story's Nuxt app is created.
   */
  runtimeConfig?: DeepPartial<NonNullable<NuxtPayload['config']>>
}

export type Meta<TCmpOrArgs = Args> = MetaVue<TCmpOrArgs> & WithNuxtParameters

export type Preview = PreviewVue & WithNuxtParameters

export type StoryFn<TCmpOrArgs = Args> = StoryFnVue<TCmpOrArgs> &
  WithNuxtParameters

export type StoryObj<TMetaOrCmpOrArgs = Args> = StoryObjVue<TMetaOrCmpOrArgs> &
  WithNuxtParameters

type DeepPartial<T> =
  T extends Record<string, unknown> ? { [K in keyof T]?: DeepPartial<T[K]> } : T

/** Adds `parameters.nuxt` to the CSF3 annotations of `@storybook/vue3-vite`. */
interface WithNuxtParameters {
  parameters?: { nuxt?: NuxtParameters }
}

/**
 * The interface for Storybook configuration in `main.ts` files.
 */
export type StorybookConfig = Omit<
  StorybookConfigBase,
  keyof StorybookConfigVite | keyof StorybookConfigFramework
> &
  StorybookConfigVite &
  StorybookConfigFramework
