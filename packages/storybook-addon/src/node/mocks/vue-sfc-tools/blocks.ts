import { parseSync } from 'oxc-parser'
import type { TemplateChildNode } from '@vue/compiler-dom'
import { validateMockCalls } from '../calls'
import type { MockCall, StoryScript } from '../calls'

interface VueStoryBlocks {
  scripts: StoryScript[]
  /** The nodes at the root of the template. */
  template: TemplateChildNode[]
  /** The template in another language, like Pug, which can't be edited in place. */
  unreadTemplate?: string
}

export async function findVueMockCalls(
  code: string,
  file: string,
): Promise<MockCall[]> {
  const blocks = await readBlocks(code, file)
  return (blocks?.scripts ?? []).flatMap(({ program }) =>
    validateMockCalls(program, file),
  )
}

export async function readBlocks(
  code: string,
  file: string,
): Promise<VueStoryBlocks | undefined> {
  const { parse } = await import('vue/compiler-sfc')
  const { descriptor, errors } = parse(code, { filename: file })
  if (errors.length > 0) {
    // skip, the vue plugin will throw
    return undefined
  }
  const { script, scriptSetup, template } = descriptor
  const html = !template?.lang || template.lang === 'html'
  return {
    scripts: [script, scriptSetup].flatMap((block) =>
      block
        ? [
            {
              offset: block.loc.start.offset,
              // With the script's extension, for the parser
              program: parseSync(`${file}.${block.lang ?? 'js'}`, block.content)
                .program,
              setup: Boolean(block.setup),
            },
          ]
        : [],
    ),
    template: (html && template?.ast?.children) || [],
    unreadTemplate: html ? undefined : template?.content,
  }
}
