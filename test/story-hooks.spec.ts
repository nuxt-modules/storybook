import { storyHooksPlugins } from '../packages/storybook-addon/src/node/plugins/story-hooks'
import {
  IN_STORY_CONTEXT,
  SPIES_RUNTIME,
  allowNestedAwaits,
  keepStoryContext,
  wrapStoryHooks,
} from '../packages/storybook-addon/src/node/mocks/story-hooks'

const FILE = '/app/components/A.stories.ts'

const IMPORT = `import * as __nuxtStorybookHooks from "${SPIES_RUNTIME}";\n`

function wrapped(code: string) {
  return wrapStoryHooks(code, FILE)?.code.replace(IMPORT, '')
}

describe(wrapStoryHooks, () => {
  it('wraps a hook written as a function or as a reference', () => {
    expect(
      wrapped(
        `export const A = meta.story({ play: async ({ mount }) => {}, beforeEach: setUp })`,
      ),
    ).toBe(
      `export const A = meta.story({ play: ${IN_STORY_CONTEXT}(async ({ mount }) => {}), beforeEach: ${IN_STORY_CONTEXT}(setUp) })`,
    )
  })

  it('wraps a hook written as a method, or as a shorthand', () => {
    expect(
      wrapped(
        `export const A: Story = { async play({ canvas }) {}, beforeEach() {}, afterEach }`,
      ),
    ).toBe(
      `export const A: Story = { play: ${IN_STORY_CONTEXT}(async function ({ canvas }) {}), beforeEach: ${IN_STORY_CONTEXT}(function () {}), afterEach: ${IN_STORY_CONTEXT}(afterEach) }`,
    )
  })

  it('wraps each hook of an array', () => {
    expect(
      wrapped(`export default { loaders: [loadUser, async () => ({})] }`),
    ).toBe(
      `export default { loaders: [${IN_STORY_CONTEXT}(loadUser), ${IN_STORY_CONTEXT}(async () => ({}))] }`,
    )
  })

  it('keeps the context in an async function passed by name', () => {
    expect(
      wrapped(`export async function load({ args }) {
  await fetchUser(args.id)
}
const click = async ({ canvas }) => await canvas.click()
const sync = () => {}
export const A = meta.story({ loaders: [load as Loader], play: click, beforeEach: sync })
export const B = meta.story({ play: click })`),
    ).toMatchInlineSnapshot(`
      "export async function load({ args }) { return __nuxtStorybookHooks.inStoryContext(async () => {
        await fetchUser(args.id)
      })() }
      const click = async ({ canvas }) => __nuxtStorybookHooks.inStoryContext(async () => await canvas.click())()
      const sync = () => {}
      export const A = meta.story({ loaders: [__nuxtStorybookHooks.inStoryContext(load as Loader)], play: __nuxtStorybookHooks.inStoryContext(click), beforeEach: __nuxtStorybookHooks.inStoryContext(sync) })
      export const B = meta.story({ play: __nuxtStorybookHooks.inStoryContext(click) })"
    `)
  })

  it('keeps the closing parentheses of a hook ending with a function in order', () => {
    expect(
      wrapped(`export const A = { play: on ? click : async () => await a() }`),
    ).toBe(
      `export const A = { play: ${IN_STORY_CONTEXT}(on ? click : async () => ${IN_STORY_CONTEXT}(async () => await a())()) }`,
    )
  })

  it('keeps the context in a default export and behind a type assertion', () => {
    expect(
      wrapped(`export default async function load() { await a() }
const click = <Hook>(async () => { await b() })
export const A = { loaders: [load], play: click }`),
    ).toMatchInlineSnapshot(`
      "export default async function load() { return __nuxtStorybookHooks.inStoryContext(async () => { await a() })() }
      const click = <Hook>(async () => { return __nuxtStorybookHooks.inStoryContext(async () => { await b() })() })
      export const A = { loaders: [__nuxtStorybookHooks.inStoryContext(load)], play: __nuxtStorybookHooks.inStoryContext(click) }"
    `)
  })

  it('leaves alone a destructured property named as a hook', () => {
    expect(wrapped(`const A = { play: ({ loaders, play }) => play() }`)).toBe(
      `const A = { play: ${IN_STORY_CONTEXT}(({ loaders, play }) => play()) }`,
    )
    expect(
      wrapStoryHooks(`const { play, beforeEach: setUp } = story`, FILE),
    ).toBeUndefined()
  })

  it('wraps the given hooks instead of the default ones', () => {
    expect(
      wrapStoryHooks(`const A = { setUp() {}, play() {} }`, FILE, ['setUp'])
        ?.code,
    ).toContain(`{ setUp: ${IN_STORY_CONTEXT}(function () {}), play() {} }`)
  })

  it('leaves alone a file without hook, and the other properties', () => {
    expect(
      wrapStoryHooks(`export const A = { args: {} }`, FILE),
    ).toBeUndefined()
    expect(
      wrapStoryHooks(`export const A = { ['play']: play, name: 'play' }`, FILE),
    ).toBeUndefined()
  })
})

describe(keepStoryContext, () => {
  it('restores the story context after the awaits of the wrapped hooks', async () => {
    const hooks = wrapStoryHooks(
      `export const A = { async beforeEach() { await load(); useGreeting.mockReturnValue('a') } }`,
      FILE,
    )
    const result = await keepStoryContext(hooks?.code ?? '', FILE)
    const code = result?.code

    expect(code).toContain(
      `;(([__temp,__restore]=__executeAsync(()=>load())),await __temp,__restore());; useGreeting.mockReturnValue('a')`,
    )
    expect(code).toContain(
      `import { executeStoryAsync as __executeAsync } from "${SPIES_RUNTIME}";`,
    )
  })

  it('leaves alone a function of the same name that the build did not add', async () => {
    expect(
      await keepStoryContext(
        `other.inStoryContext(async () => { await load() })`,
        FILE,
      ),
    ).toBeUndefined()
  })

  it('leaves alone the awaits of the other functions', async () => {
    expect(
      await keepStoryContext(`async function setUp() { await load() }`, FILE),
    ).toBeUndefined()
  })
})

describe(allowNestedAwaits, () => {
  it('makes async the function of an awaited expression with an await of its own', async () => {
    const hooks = wrapStoryHooks(
      `export const A = { async play() { await expect(await find()).toBe(1); await load() } }`,
      FILE,
    )
    const result = await keepStoryContext(hooks?.code ?? '', FILE)
    const awaits = result?.code ?? ''
    const code = allowNestedAwaits(awaits, FILE)?.code

    expect(code).toContain('__executeAsync(async ()=>expect(')
    expect(code).toContain('__executeAsync(()=>find())')
    expect(code).toContain('__executeAsync(()=>load())')
  })

  it('leaves alone a file without nested await', () => {
    expect(
      allowNestedAwaits('__executeAsync(()=>load())', FILE),
    ).toBeUndefined()
  })
})

describe(storyHooksPlugins, () => {
  it('wraps the hooks of the scripts mocking an auto-import only', () => {
    const transform = storyHooksPlugins()[0]?.transform as Transform
    const story = `mockNuxtImport('useGreeting')\nexport const A = { beforeEach() {} }`

    expect(transform.call({}, story, FILE)?.code).toContain(
      `beforeEach: ${IN_STORY_CONTEXT}(function () {})`,
    )
    expect(transform.call({}, story, '/app/components/A.vue')).toBeUndefined()
    expect(
      transform.call({}, `export const A = { play() {} }`, FILE),
    ).toBeUndefined()
  })

  it('wraps the hooks it is given', () => {
    const transform = storyHooksPlugins(['setUp'])[0]?.transform as Transform
    const story = `mockNuxtImport('useGreeting')\nexport const A = { setUp() {}, play() {} }`

    expect(transform.call({}, story, FILE)?.code).toContain(
      `{ setUp: ${IN_STORY_CONTEXT}(function () {}), play() {} }`,
    )
  })
})

type Transform = (
  this: unknown,
  code: string,
  id: string,
) => { code: string } | undefined
