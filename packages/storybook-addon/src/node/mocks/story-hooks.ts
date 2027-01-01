import { genImport } from 'knitwork'
import MagicString from 'magic-string'
import { Visitor, parseSync } from 'oxc-parser'
import { resolve } from 'pathe'
import { createTransformer } from 'unctx/transform'
import type { SourceMap } from 'magic-string'
import type {
  ArrayExpression,
  ArrowFunctionExpression,
  Expression,
  Function as OxcFunction,
  ObjectPropertyKind,
} from 'oxc-parser'
import type { Transformer } from 'unctx/transform'
import { runtimeDir } from '../../dirs'
import type { StoryScript } from './calls'

export const SPIES_RUNTIME = resolve(runtimeDir, 'mocks/story-spies')

const HOOKS_NAMESPACE = '__nuxtStorybookHooks'

/** What the wrapped hooks call, which the `await`s are transformed in. */
export const IN_STORY_CONTEXT = `${HOOKS_NAMESPACE}.inStoryContext`

// The local name `unctx/transform` gives its helper
const EXECUTE_ASYNC = '__executeAsync'

let awaits: Promise<Transformer> | undefined

/** The annotations of a story or a meta running story code. */
export const DEFAULT_STORY_HOOKS = [
  'afterEach',
  'beforeEach',
  'loaders',
  'play',
]

export function hasStoryHook(code: string, hooks: string[]): boolean {
  return hooks.some((hook) => code.includes(hook))
}

/**
 * Wraps the hooks written in a story file to run in the context of their story:
 *
 *     beforeEach() {}            ->  beforeEach: inStoryContext(function () {})
 *     play: async () => {}       ->  play: inStoryContext(async () => {})
 *     loaders: [loadUser]        ->  loaders: [inStoryContext(loadUser)]
 */
export function wrapStoryHooks(
  code: string,
  file: string,
  hooks = DEFAULT_STORY_HOOKS,
): { code: string; map: SourceMap } | undefined {
  const source = new MagicString(code)
  const { program } = parseSync(file, code)
  const script = { offset: 0, program, setup: false }
  const wrapper = createHookWrapper(source, [script])
  wrapper.wrapObjects(script, hooks)
  if (!wrapper.wrapped()) {
    return undefined
  }
  source.prepend(STORY_HOOKS_IMPORT)
  return { code: source.toString(), map: source.generateMap({ hires: true }) }
}

export const STORY_HOOKS_IMPORT = `${genImport(SPIES_RUNTIME, { as: HOOKS_NAMESPACE, name: '*' })}\n`

export function wrapInStoryContext(
  source: MagicString,
  start: number,
  end: number,
): void {
  source.appendRight(start, `${IN_STORY_CONTEXT}(`)
  source.appendLeft(end, ')')
}

export interface HookWrapper {
  /** Keeps the context after the `await`s of a function declared in the scripts. */
  keepDeclared(name: string): void
  /** Wraps the hooks in the objects of a script, like `{ play: click }`. */
  wrapObjects(script: StoryScript, hooks: string[]): void
  /** Wraps an expression giving a hook or a list of hooks. */
  wrapReference(expression: Expression, offset: number): void
  /** Whether `STORY_HOOKS_IMPORT` is needed. */
  wrapped(): boolean
}

type AnyFunction = ArrowFunctionExpression | OxcFunction

interface Declared {
  node: Expression
  offset: number
}

/**
 * Wraps hooks to run in the context of their story. A hook given by name is
 * also edited where the scripts declare it, as the context is only kept after
 * the `await`s of a function written inside `inStoryContext()`:
 *
 *     async function load() { await fetchUser() }
 *     // becomes
 *     async function load() { return inStoryContext(async () => { await fetchUser() })() }
 */
export function createHookWrapper(
  source: MagicString,
  scripts: StoryScript[],
): HookWrapper {
  const declared = declaredValues(scripts)
  const kept = new Set<string>()
  let wrapped = false

  function keepBody(fn: AnyFunction, offset: number) {
    const { body } = fn
    if (!fn.async || fn.generator || !body) {
      return
    }
    wrapped = true
    if (body.type === 'BlockStatement') {
      source.appendLeft(
        offset + body.start + 1,
        ` return ${IN_STORY_CONTEXT}(async () => {`,
      )
      source.appendRight(offset + body.end - 1, '})() ')
    } else {
      source.appendLeft(offset + body.start, `${IN_STORY_CONTEXT}(async () => `)
      // Left of the end, before the `)` of an expression wrapped after it
      source.appendLeft(offset + body.end, ')()')
    }
  }

  function keep(expression: Expression, offset: number) {
    const value = unwrap(expression)
    if (isFunction(value)) {
      keepBody(value, offset)
    } else if (value.type === 'Identifier') {
      keepDeclared(value.name)
    } else if (value.type === 'ConditionalExpression') {
      keep(value.consequent, offset)
      keep(value.alternate, offset)
    } else if (value.type === 'LogicalExpression') {
      keep(value.left, offset)
      keep(value.right, offset)
    } else if (value.type === 'ArrayExpression') {
      for (const element of elementsOf(value)) {
        keep(element, offset)
      }
    }
  }

  function keepDeclared(name: string) {
    const found = declared.get(name)
    if (found && !kept.has(name)) {
      kept.add(name)
      keep(found.node, found.offset)
    }
  }

  function wrapReference(expression: Expression, offset: number) {
    const value = unwrap(expression)
    if (value.type === 'ArrayExpression') {
      for (const element of elementsOf(value)) {
        wrapReference(element, offset)
      }
      return
    }
    wrapped = true
    if (isFunction(value)) {
      // Wrapped itself, for its `await`s to be found
      wrapInStoryContext(source, offset + value.start, offset + value.end)
    } else {
      // First, for its edits to stay inside the wrapped expression
      keep(value, offset)
      wrapInStoryContext(
        source,
        offset + expression.start,
        offset + expression.end,
      )
    }
  }

  function wrapObjects({ offset, program }: StoryScript, hooks: string[]) {
    new Visitor({
      ObjectExpression(object) {
        for (const node of object.properties) {
          wrapHook(node)
        }
      },
    }).visit(program)

    function wrapHook(node: ObjectPropertyKind) {
      const name = hookName(node, hooks)
      if (!name || node.type !== 'Property') {
        return
      }
      const { value } = node
      if (node.shorthand) {
        wrapped = true
        source.overwrite(
          offset + node.start,
          offset + node.end,
          `${name}: ${IN_STORY_CONTEXT}(${name})`,
        )
        keepDeclared(name)
      } else if (node.method && value.type === 'FunctionExpression') {
        const keyword = value.async ? 'async function' : 'function'
        const star = value.generator ? '*' : ''
        wrapped = true
        source.overwrite(
          offset + node.start,
          offset + value.start,
          `${name}: ${IN_STORY_CONTEXT}(${keyword}${star} `,
        )
        source.appendLeft(offset + node.end, ')')
      } else {
        wrapReference(value as Expression, offset)
      }
    }
  }

  return {
    keepDeclared,
    wrapObjects,
    wrapReference,
    wrapped: () => wrapped,
  }
}

// The functions and values declared at the top level of the scripts
function declaredValues(scripts: StoryScript[]): Map<string, Declared> {
  const declared = new Map<string, Declared>()
  for (const { offset, program } of scripts) {
    for (const exported of program.body) {
      const statement =
        (exported.type === 'ExportNamedDeclaration' ||
          exported.type === 'ExportDefaultDeclaration') &&
        exported.declaration
          ? exported.declaration
          : exported
      if (statement.type === 'FunctionDeclaration' && statement.id) {
        declared.set(statement.id.name, { node: statement, offset })
      }
      if (statement.type !== 'VariableDeclaration') {
        continue
      }
      for (const { id, init } of statement.declarations) {
        if (id.type === 'Identifier' && init) {
          declared.set(id.name, { node: init, offset })
        }
      }
    }
  }
  return declared
}

function isFunction(node: Expression): node is AnyFunction {
  return (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression'
  )
}

// The elements of `[a, ...b]` are `a` and `b`
function elementsOf(array: ArrayExpression): Expression[] {
  return array.elements.flatMap((element) => {
    if (!element) {
      return []
    }
    return [element.type === 'SpreadElement' ? element.argument : element]
  })
}

// `(click)`, `click!` and `click as Hook` are `click`
function unwrap(expression: Expression): Expression {
  let value = expression
  while (
    value.type === 'ParenthesizedExpression' ||
    value.type === 'TSAsExpression' ||
    value.type === 'TSSatisfiesExpression' ||
    value.type === 'TSTypeAssertion' ||
    value.type === 'TSNonNullExpression'
  ) {
    value = value.expression
  }
  return value
}

function hookName(
  node: ObjectPropertyKind,
  hooks: string[],
): string | undefined {
  if (node.type !== 'Property' || node.computed || node.kind !== 'init') {
    return undefined
  }
  const { key } = node
  const name = key.type === 'Identifier' ? key.name : undefined
  return name !== undefined && hooks.includes(name) ? name : undefined
}

export async function keepStoryContext(
  code: string,
  file: string,
): Promise<{ code: string; map: string } | undefined> {
  awaits ??= createTransformer({
    // Matched by the name of the property called
    asyncFunctions: ['inStoryContext'],
    helperModule: SPIES_RUNTIME,
    helperName: 'executeStoryAsync',
  })
  const transformer = await awaits
  // `unctx` matches any `inStoryContext()`: only the one the build added
  const result =
    code.includes(IN_STORY_CONTEXT) && transformer.shouldTransform(code)
      ? transformer.transform(code)
      : undefined
  return (
    result && {
      code: result.code,
      map: result.magicString
        .generateMap({ hires: true, includeContent: true, source: file })
        .toString(),
    }
  )
}

/**
 * Lets an awaited expression have an `await` of its own, which
 * `unctx/transform` leaves in a function that is not async:
 *
 *     __executeAsync(()=>expect(await find()))
 *     // becomes
 *     __executeAsync(async ()=>expect(await find()))
 */
export function allowNestedAwaits(
  code: string,
  file: string,
): { code: string; map: SourceMap } | undefined {
  if (!code.includes(EXECUTE_ASYNC)) {
    return undefined
  }
  const source = new MagicString(code)
  const executed = new Set<object>()
  const functions: object[] = []
  const enter = (node: object) => functions.push(node)
  const exit = () => functions.pop()

  new Visitor({
    ArrowFunctionExpression: enter,
    'ArrowFunctionExpression:exit': exit,
    AwaitExpression() {
      const current = functions.at(-1)
      if (current && executed.delete(current) && 'start' in current) {
        source.appendLeft(Number(current.start), 'async ')
      }
    },
    CallExpression(node) {
      const [run] = node.arguments
      if (
        node.callee.type === 'Identifier' &&
        node.callee.name === EXECUTE_ASYNC &&
        run?.type === 'ArrowFunctionExpression' &&
        !run.async
      ) {
        executed.add(run)
      }
    },
    FunctionDeclaration: enter,
    'FunctionDeclaration:exit': exit,
    FunctionExpression: enter,
    'FunctionExpression:exit': exit,
  }).visit(parseSync(file, code).program)

  return source.hasChanged()
    ? { code: source.toString(), map: source.generateMap({ hires: true }) }
    : undefined
}
