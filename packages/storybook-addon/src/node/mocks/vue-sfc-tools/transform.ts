import MagicString from 'magic-string'
import type { SourceMap } from 'magic-string'
import { FILE_CALLS_IMPORT, editStoryFile, hasFileCall } from '../calls'
import type { StoryFileEdit } from '../calls'
import {
  DEFAULT_STORY_HOOKS,
  IN_STORY_CONTEXT,
  STORY_HOOKS_IMPORT,
  createHookWrapper,
  wrapInStoryContext,
} from '../story-hooks'
import { readBlocks } from './blocks'
import { findTemplateCall, getTemplateHooks, parseExpression } from './template'

/** `injectStoryFile` and `wrapStoryHooks`, for a `.stories.vue` file. */
export async function transformVueStoryFile(
  code: string,
  {
    hooks = DEFAULT_STORY_HOOKS,
    ...edit
  }: StoryFileEdit & { hooks?: string[] },
): Promise<{ code: string; map: SourceMap } | undefined> {
  const { file } = edit
  const blocks = await readBlocks(code, file)
  const [first] = blocks?.scripts ?? []
  if (!blocks || !first) {
    return undefined
  }
  const { scripts, template, unreadTemplate } = blocks
  if (unreadTemplate && hasFileCall(unreadTemplate)) {
    throw new Error(
      `${file}: a mock or an endpoint can't be set in a template that is not HTML, where it is not read at build time. Call it in a function of the script, and give that function to the story.`,
    )
  }
  const call = findTemplateCall(template, file)
  if (call) {
    throw new Error(
      `${file}: ${call}() is called in the template, where it is not read at build time. Call it in a function of the script, and give that function to the story: \`:before-each="mockGreeting"\`.`,
    )
  }

  const source = new MagicString(code)
  const wrapper = createHookWrapper(source, scripts)
  let fileCalls = false
  for (const script of scripts) {
    const edited = editStoryFile(source, script, edit)
    fileCalls ||= edited.fileCalls
    wrapper.wrapObjects(script, hooks)
  }

  const templateHooks = getTemplateHooks(template, hooks)
  for (const { content, end, name, start } of templateHooks) {
    if (content === undefined) {
      // `:play` is `:play="play"`
      source.appendLeft(end, `="${IN_STORY_CONTEXT}(${name})"`)
      wrapper.keepDeclared(name)
      continue
    }
    if (!content.trim()) {
      // Vue reports it
      continue
    }
    // Parentheses make it parse as an expression
    const expression = parseExpression(`(${content})`, file)
    // They differ when the source has HTML entities, like `&amp;`
    if (expression && content === code.slice(start, end)) {
      wrapper.wrapReference(expression, start - 1)
    } else {
      wrapInStoryContext(source, start, end)
    }
  }

  if (!source.hasChanged()) {
    return undefined
  }
  // Both scripts share their imports. First, before the edits of the script
  source.prependLeft(
    first.offset,
    `\n${fileCalls ? FILE_CALLS_IMPORT : ''}${templateHooks.length > 0 || wrapper.wrapped() ? STORY_HOOKS_IMPORT : ''}`,
  )
  return { code: source.toString(), map: source.generateMap({ hires: true }) }
}
