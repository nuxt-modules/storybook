import { createRequire } from 'node:module'
import { runtimeDir } from '../packages/storybook-addon/src/dirs'
import {
  findVueMockCalls,
  transformVueStoryFile,
} from '../packages/storybook-addon/src/node/mocks/vue-sfc-tools'
import {
  IN_STORY_CONTEXT,
  keepStoryContext,
} from '../packages/storybook-addon/src/node/mocks/story-hooks'

const FILE = '/app/components/A.stories.vue'

const EDIT = {
  file: FILE,
  generation: 3,
  importPath: './components/A.stories.vue',
}

async function transformed(code: string) {
  const result = await transformVueStoryFile(code, EDIT)
  return result?.code.replaceAll(runtimeDir, '<runtime>')
}

describe(findVueMockCalls, () => {
  it('reads the mock calls of both scripts', async () => {
    await expect(
      findVueMockCalls(
        `<script lang="ts">
mockNuxtImport('useCounter', () => () => 1 as number)
</script>
<script setup lang="ts">
const mock = () => { mockComponent('MyAvatar', Mock) }
</script>
<template><Story name="A" /></template>`,
        FILE,
      ),
    ).resolves.toMatchInlineSnapshot(`
      [
        {
          "kind": "imports",
          "name": "useCounter",
        },
        {
          "kind": "components",
          "name": "MyAvatar",
        },
      ]
    `)
  })
})

describe(transformVueStoryFile, () => {
  it('ties the mocks of the plain script to the file', async () => {
    await expect(
      transformed(`<script lang="ts">
const useCounter = mockNuxtImport('useCounter', factory)
mockComponent('MyAvatar', () => import('./MyAvatar.mock.vue'))
registerEndpoint('/api', handler)
</script>

<script setup lang="ts">
const { Story } = preview.meta({})
</script>

<template>
  <Story name="A" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script lang="ts">
      import * as __nuxtStorybookFile from "<runtime>/file-calls";

      const useCounter = __nuxtStorybookFile.mockNuxtImport("./components/A.stories.vue", 3, 'useCounter', factory)
      __nuxtStorybookFile.mockComponent("./components/A.stories.vue", 3, 'MyAvatar', () => import('./MyAvatar.mock.vue'))
      __nuxtStorybookFile.registerEndpoint("./components/A.stories.vue", 3, '/api', handler)
      </script>

      <script setup lang="ts">
      const { Story } = preview.meta({})
      </script>

      <template>
        <Story name="A" />
      </template>"
    `)
  })

  it('wraps the hooks of the script', async () => {
    await expect(
      transformed(`<script setup lang="ts">
const { Story } = preview.meta({
  beforeEach() {
    mockNuxtImport(useA, a)
  },
})
</script>

<template>
  <Story name="A" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script setup lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      const { Story } = preview.meta({
        beforeEach: __nuxtStorybookHooks.inStoryContext(function () {
          mockNuxtImport("useA", a)
        }),
      })
      </script>

      <template>
        <Story name="A" />
      </template>"
    `)
  })

  it('wraps a hook where it is passed, and keeps the context where it is declared', async () => {
    await expect(
      transformed(`<script setup lang="ts">
import { hover } from './hover'
const { Story } = preview.meta({})
const click = async ({ canvas }: Context) => {}
const mockA = () => {
  mockNuxtImport('useA', a)
}
function load() {}
</script>

<template>
  <Story name="A" :before-each="mockA" :play="click" />
  <Story name="B" :loaders="[mockA, click, load]" :play="hover" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script setup lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      import { hover } from './hover'
      const { Story } = preview.meta({})
      const click = async ({ canvas }: Context) => { return __nuxtStorybookHooks.inStoryContext(async () => {})() }
      const mockA = () => {
        mockNuxtImport('useA', a)
      }
      function load() {}
      </script>

      <template>
        <Story name="A" :before-each="__nuxtStorybookHooks.inStoryContext(mockA)" :play="__nuxtStorybookHooks.inStoryContext(click)" />
        <Story name="B" :loaders="[__nuxtStorybookHooks.inStoryContext(mockA), __nuxtStorybookHooks.inStoryContext(click), __nuxtStorybookHooks.inStoryContext(load)]" :play="__nuxtStorybookHooks.inStoryContext(hover)" />
      </template>"
    `)
  })

  it('wraps the body of an async function passed by name once', async () => {
    await expect(
      transformed(`<script setup lang="ts">
const { Story } = preview.meta({})
async function load({ args }: Context) {
  await fetchUser(args.id)
  useA.mockReturnValue(1)
}
</script>

<template>
  <Story name="A" :before-each="load" />
  <Story name="B" :loaders="[load]" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script setup lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      const { Story } = preview.meta({})
      async function load({ args }: Context) { return __nuxtStorybookHooks.inStoryContext(async () => {
        await fetchUser(args.id)
        useA.mockReturnValue(1)
      })() }
      </script>

      <template>
        <Story name="A" :before-each="__nuxtStorybookHooks.inStoryContext(load)" />
        <Story name="B" :loaders="[__nuxtStorybookHooks.inStoryContext(load)]" />
      </template>"
    `)
  })

  it('wraps a hook written in the template, and no other prop', async () => {
    await expect(
      transformed(`<script setup lang="ts">
const { Story } = preview.meta({})
</script>

<template>
  <Story
    name="A"
    :args="{ play: 1 }"
    :before-each="() => { useA.mockReturnValue(1) }"
  />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script setup lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      const { Story } = preview.meta({})
      </script>

      <template>
        <Story
          name="A"
          :args="{ play: 1 }"
          :before-each="__nuxtStorybookHooks.inStoryContext(() => { useA.mockReturnValue(1) })"
        />
      </template>"
    `)
  })

  it('keeps the context in an async function given to the meta', async () => {
    await expect(
      transformed(`<script lang="ts">
async function load() {
  await fetchUser()
  useA.mockReturnValue(1)
}
</script>

<script setup lang="ts">
const { Story } = preview.meta({ beforeEach: load })
</script>

<template>
  <Story name="A" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      async function load() { return __nuxtStorybookHooks.inStoryContext(async () => {
        await fetchUser()
        useA.mockReturnValue(1)
      })() }
      </script>

      <script setup lang="ts">
      const { Story } = preview.meta({ beforeEach: __nuxtStorybookHooks.inStoryContext(load) })
      </script>

      <template>
        <Story name="A" />
      </template>"
    `)
  })

  it('wraps the other ways to give a hook in the template', async () => {
    await expect(
      transformed(`<script setup lang="ts">
const { Story } = preview.meta({})
const play = async () => { await click() }
const ls = [async () => { await a() }]
</script>

<template>
  <Story name="A" :play />
  <Story name="B" :play="play!" :loaders="[...ls]" />
  <Story name="C" :play="a &amp;&amp; b" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script setup lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      const { Story } = preview.meta({})
      const play = async () => { return __nuxtStorybookHooks.inStoryContext(async () => { await click() })() }
      const ls = [async () => { return __nuxtStorybookHooks.inStoryContext(async () => { await a() })() }]
      </script>

      <template>
        <Story name="A" :play="__nuxtStorybookHooks.inStoryContext(play)" />
        <Story name="B" :play="__nuxtStorybookHooks.inStoryContext(play!)" :loaders="[...__nuxtStorybookHooks.inStoryContext(ls)]" />
        <Story name="C" :play="__nuxtStorybookHooks.inStoryContext(a &amp;&amp; b)" />
      </template>"
    `)
  })

  it('adds its imports before a mock on the line of the script tag', async () => {
    await expect(
      transformed(`<script>mockNuxtImport('useA', a)</script>

<script setup>
const { Story } = preview.meta({})
</script>

<template>
  <Story name="A" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script>
      import * as __nuxtStorybookFile from "<runtime>/file-calls";
      __nuxtStorybookFile.mockNuxtImport("./components/A.stories.vue", 3, 'useA', a)</script>

      <script setup>
      const { Story } = preview.meta({})
      </script>

      <template>
        <Story name="A" />
      </template>"
    `)
  })

  it('keeps the closing parentheses of a hook ending with a function in order', async () => {
    await expect(
      transformed(`<script setup lang="ts">
const { Story } = preview.meta({ play: on ? click : async () => await a() })
</script>

<template>
  <Story name="A" :play="on ? click : async () => await a()" />
</template>`),
    ).resolves.toMatchInlineSnapshot(`
      "<script setup lang="ts">
      import * as __nuxtStorybookHooks from "<runtime>/mocks/story-spies";

      const { Story } = preview.meta({ play: __nuxtStorybookHooks.inStoryContext(on ? click : async () => __nuxtStorybookHooks.inStoryContext(async () => await a())()) })
      </script>

      <template>
        <Story name="A" :play="__nuxtStorybookHooks.inStoryContext(on ? click : async () => __nuxtStorybookHooks.inStoryContext(async () => await a())())" />
      </template>"
    `)
  })

  it('writes a path that can not close the script', async () => {
    const result = await transformVueStoryFile(
      `<script>mockNuxtImport('useA', a)</script><script setup>const { Story } = preview.meta({})</script><template><Story name="A" /></template>`,
      { ...EDIT, importPath: './a</script><script setup>x/A.stories.vue' },
    )
    expect(result?.code).toContain(
      String.raw`"./a\u003C/script>\u003Cscript setup>x/A.stories.vue"`,
    )
  })

  it('keeps the context of a hook of the template inlined by a build', async () => {
    // The addon resolves its own `vue`, not the one of the tests
    const addon = createRequire(
      new URL('../packages/storybook-addon/package.json', import.meta.url),
    )
    const { compileScript, parse } = addon(
      'vue/compiler-sfc',
    ) as typeof import('vue/compiler-sfc')
    const file = await transformVueStoryFile(
      `<script setup>
const { Story } = preview.meta({})
</script>

<template>
  <Story name="A" :play="async () => { await a(); b() }" />
</template>`,
      EDIT,
    )
    const { descriptor } = parse(file?.code ?? '', { filename: FILE })
    const script = compileScript(descriptor, { id: 'a', inlineTemplate: true })

    const result = await keepStoryContext(script.content, FILE)

    expect(script.content).toContain(`play: ${IN_STORY_CONTEXT}(async () => {`)
    expect(result?.code).toContain(
      `(([__temp,__restore]=__executeAsync(()=>_ctx.a())),await __temp,__restore());`,
    )
  })

  it('refuses a mock at the top level of the setup script', async () => {
    await expect(
      transformed(`<script setup>
mockNuxtImport('useA', a)
</script>

<template>
  <Story name="A" />
</template>`),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: /app/components/A.stories.vue: mockNuxtImport() is at the top level of \`<script setup>\`, which runs again for each story. Call it in a plain \`<script>\` block, where it applies to every story of the file, or in a hook of a story.]`,
    )
  })

  it('refuses a mock in the template', async () => {
    await expect(
      transformed(`<script setup>
const { Story } = preview.meta({})
</script>

<template>
  <Story name="A" :before-each="() => mockNuxtImport('useA', a)" />
</template>`),
    ).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: /app/components/A.stories.vue: mockNuxtImport() is called in the template, where it is not read at build time. Call it in a function of the script, and give that function to the story: \`:before-each="mockGreeting"\`.]`,
    )
  })

  it.each([
    `<Story name="A" @click="a(); registerEndpoint('/x', h)" />`,
    `<Story name="A"><p v-for="x of mockComponent('a', b)" /></Story>`,
  ])('refuses a mock in %s', async (story) => {
    await expect(
      transformed(`<script setup>
const { Story } = preview.meta({})
</script>

<template>
  ${story}
</template>`),
    ).rejects.toThrow('is called in the template')
  })

  it('refuses a mock in a template that is not HTML', async () => {
    await expect(
      transformed(`<script setup>
const { Story } = preview.meta({})
</script>

<template lang="pug">
Story(name="A" :before-each="() => mockComponent('a', b)")
</template>`),
    ).rejects.toThrow("can't be set in a template that is not HTML")
  })

  it('allows the name of a mock in a comment or a text of the template', async () => {
    await expect(
      transformed(`<script setup>
const { Story } = preview.meta({})
</script>

<template>
  <!-- Uses registerEndpoint('/api') -->
  <Story name="A" :args="{ text: 'mockComponent(x)' }">
    <code>mockNuxtImport('useA', a)</code>
  </Story>
</template>`),
    ).resolves.toBeUndefined()
  })

  it('leaves a file without mocks nor hooks', async () => {
    await expect(
      transformed(`<script setup>
const { Story } = preview.meta({})
</script>

<template>
  <Story name="A" />
</template>`),
    ).resolves.toBeUndefined()
  })
})
