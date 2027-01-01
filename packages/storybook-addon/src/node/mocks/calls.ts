import { genImport, genString } from 'knitwork'
import MagicString from 'magic-string'
import { Visitor, parseSync } from 'oxc-parser'
import { dirname, normalize, relative, resolve } from 'pathe'
import { resolveAlias } from 'pathe/utils'
import type { Component } from '@nuxt/schema'
import type { SourceMap } from 'magic-string'
import type { CallExpression, Expression, Program, Statement } from 'oxc-parser'
import type { Import } from 'unimport'
import { runtimeDir } from '../../dirs'

/** A runtime auto-import: the export `name` of `from`, used as `as`. */
export interface MockedImport {
  as: string
  from: string
  name: string
}

/** A Nuxt component: the export `name` of `filePath`, or a server island. */
export interface MockedComponent {
  filePath: string
  name: string
  pascalName: string
  server: boolean
}

/**
 * A component as a story file names it: by its PascalCase or kebab-case
 * name, or by its path, relative to the story file or with an alias.
 */
export interface ComponentReference {
  file: string
  name: string
}

export type ComponentResolver = (
  reference: ComponentReference,
) => Component | undefined

export interface MockedNames {
  components: ComponentReference[]
  imports: string[]
}

export type MockKind = keyof MockedNames

export interface MockCall {
  kind: MockKind
  name: string
}

export const MOCK_CALLS: Record<MockKind, string> = {
  components: 'mockComponent',
  imports: 'mockNuxtImport',
}

export const SCRIPT_FILE_RE = /\.[cm]?[jt]sx?$/

export const VUE_STORY_FILE_RE = /\.stories\.vue$/

export const FILE_CALLS_RUNTIME = resolve(runtimeDir, 'file-calls')

const FILE_CALLS_NAMESPACE = '__nuxtStorybookFile'

/** Auto-imports always mocked: the preview keeps `navigateTo` in the story. */
export const BUILT_IN_MOCKS = ['navigateTo']

const ENDPOINT_CALL = 'registerEndpoint'

// The top-level calls told the story file they are in
const FILE_CALLS = new Set([...Object.values(MOCK_CALLS), ENDPOINT_CALL])

const KINDS = Object.keys(MOCK_CALLS) as MockKind[]

/** A string literal that can't close the `<script>` of a Vue file it is written in. */
export function genSourceString(value: string): string {
  return genString(value).replaceAll('<', String.raw`\u003C`)
}

export function hasFileCall(code: string): boolean {
  return [...FILE_CALLS].some((callee) => code.includes(callee))
}

/**
 * Sends each top-level mock and `registerEndpoint` call to its file-scoped
 * version, with the story's import path and the transform generation. The
 * other calls apply to the story whose hook is running.
 * Names each mock as the runtime does.
 */
export function injectStoryFile(
  code: string,
  file: string,
  importPath: string,
  generation: number,
  resolveComponent?: ComponentResolver,
): { code: string; map: SourceMap } {
  const { program } = parseSync(file, code)
  const source = new MagicString(code)
  const edited = editStoryFile(
    source,
    { offset: 0, program, setup: false },
    { file, generation, importPath, resolveComponent },
  )
  if (edited.fileCalls) {
    source.prepend(FILE_CALLS_IMPORT)
  }
  return { code: source.toString(), map: source.generateMap({ hires: true }) }
}

export const FILE_CALLS_IMPORT = `${genImport(FILE_CALLS_RUNTIME, { name: '*', as: FILE_CALLS_NAMESPACE })}\n`

/** A script of a story file. */
export interface StoryScript {
  /** Where the script starts in the source. */
  offset: number
  program: Program
  /** Whether it is a `<script setup>`, which runs for each story. */
  setup: boolean
}

export interface StoryFileEdit {
  file: string
  generation: number
  importPath: string
  resolveComponent?: ComponentResolver
}

/** Edits the mock calls of a script. `fileCalls`: `FILE_CALLS_IMPORT` is needed. */
export function editStoryFile(
  source: MagicString,
  { offset, program, setup }: StoryScript,
  { file, generation, importPath, resolveComponent }: StoryFileEdit,
): { fileCalls: boolean } {
  validateMockCalls(program, file)
  const fileCalls = findFileCalls(program.body, file)
  for (const call of fileCalls) {
    if (setup) {
      throw new Error(
        `${file}: ${calleeName(call)}() is at the top level of \`<script setup>\`, which runs again for each story. Call it in a plain \`<script>\` block, where it applies to every story of the file, or in a hook of a story.`,
      )
    }
    source.appendLeft(offset + call.callee.start, `${FILE_CALLS_NAMESPACE}.`)
    source.appendRight(
      offset + call.arguments[0]!.start,
      `${genSourceString(importPath)}, ${generation}, `,
    )
  }
  for (const call of findCalls(program, isMockCall)) {
    const [target] = call.arguments
    const name = runtimeName(call, file, resolveComponent)
    if (target && name !== undefined) {
      source.update(offset + target.start, offset + target.end, genString(name))
    }
  }
  return { fileCalls: fileCalls.length > 0 }
}

/** Finds the Nuxt component a story file names, as `@nuxt/test-utils` does. */
export function createComponentResolver(
  components: Component[],
  alias: Record<string, string>,
): ComponentResolver {
  return ({ file, name }) => {
    const path = withoutExtension(
      name.startsWith('.')
        ? resolve(dirname(file), name)
        : normalize(resolveAlias(name, alias)),
    )
    return findComponent(
      components,
      (component) =>
        component.pascalName === name ||
        component.kebabName === name ||
        withoutExtension(normalize(component.filePath)) === path,
    )
  }
}

export function storyImportPath(
  file: string,
  workingDir = process.cwd(),
): string {
  const path = relative(workingDir, file)
  return path.startsWith('../') ? path : `./${path}`
}

export function resolveMockedImports(
  names: string[],
  imports: Import[],
): MockedImport[] {
  const byName = new Map<string, Import>()
  for (const entry of imports) {
    if (!entry.disabled && !entry.type) {
      byName.set(entry.as ?? entry.name, entry)
    }
  }

  return names.flatMap((as) => {
    const entry = byName.get(as)

    if (!entry) {
      if (!BUILT_IN_MOCKS.includes(as)) {
        warnUnknown('imports', as, 'a Nuxt auto-import')
      }
      return []
    }
    return [{ as, from: entry.from, name: entry.name }]
  })
}

export function resolveMockedComponents(
  references: ComponentReference[],
  resolveComponent: ComponentResolver,
): MockedComponent[] {
  const mocked = new Map<string, MockedComponent>()
  for (const reference of references) {
    const component = resolveComponent(reference)
    if (component) {
      mocked.set(component.pascalName, {
        filePath: component.filePath,
        name: component.export,
        pascalName: component.pascalName,
        server: component.mode === 'server',
      })
    } else {
      warnUnknown('components', reference.name, 'a Nuxt component')
    }
  }
  return [...mocked.values()]
}

export function findMockCalls(code: string, file: string): MockCall[] {
  return validateMockCalls(parseSync(file, code).program, file)
}

// Calls in story hooks are `registerEndpoint(context, ...)`, scoped by the context
function findFileCalls(body: Statement[], file: string): CallExpression[] {
  const calls = body.flatMap(topLevelExpressions).filter(isFileCall)
  for (const call of calls) {
    if (calleeName(call) === ENDPOINT_CALL && call.arguments.length < 2) {
      throw new Error(`${file}: ${ENDPOINT_CALL}() needs a url and an endpoint`)
    }
  }
  return calls
}

/** Finds the calls at any level: those of the story hooks too. */
export function findCalls(
  program: Program,
  matches: (call: CallExpression) => boolean,
): CallExpression[] {
  const calls: CallExpression[] = []
  new Visitor({
    CallExpression(node) {
      if (matches(node)) {
        calls.push(node)
      }
    },
  }).visit(program)
  return calls
}

export function validateMockCalls(program: Program, file: string): MockCall[] {
  const topLevel = new Set(
    program.body.flatMap(topLevelExpressions).filter(isMockCall),
  )

  const names = new Set<string>()
  return findCalls(program, isMockCall).map((call) => {
    const callee = calleeName(call)
    const kind = kindOf(callee) ?? 'imports'
    const [target, factory] = call.arguments
    // Like `@nuxt/test-utils`, an import is also named by itself
    const name =
      kind === 'imports' && target?.type === 'Identifier'
        ? target.name
        : target?.type === 'Literal' && target.value
    if (typeof name !== 'string') {
      throw new Error(
        `${file}: ${callee}() needs a string literal as name, as it is read at build time`,
      )
    }
    if (kind === 'components' && !factory) {
      throw new Error(
        `${file}: ${callee}('${name}') needs the mock component, or a factory returning it`,
      )
    }
    const key = `${kind}:${name}`
    // Each story may mock a name again in its hooks
    if (topLevel.has(call) && names.has(key)) {
      throw new Error(
        `${file}: '${name}' is mocked twice. Each name can only be mocked once per story file.`,
      )
    }
    names.add(key)
    return { kind, name }
  })
}

// `mockNuxtImport(useRoute, ...)` and `mockComponent('my-avatar', ...)` name
// The import and the component as the runtime registers them
function runtimeName(
  call: CallExpression,
  file: string,
  resolveComponent?: ComponentResolver,
): string | undefined {
  const [target] = call.arguments
  if (target?.type === 'Identifier') {
    return target.name
  }
  if (
    kindOf(calleeName(call)) === 'components' &&
    target?.type === 'Literal' &&
    typeof target.value === 'string'
  ) {
    return resolveComponent?.({ file, name: target.value })?.pascalName
  }
}

// Nuxt's client loader prefers the client version of a component and falls
// Back to the server one, which it renders as an island
function findComponent(
  components: Component[],
  matches: (component: Component) => boolean,
): Component | undefined {
  const candidates = components.filter(
    (component) => matches(component) && !component._raw,
  )
  return (
    candidates.find((component) => component.mode !== 'server') ?? candidates[0]
  )
}

function withoutExtension(path: string): string {
  return path.replace(/\.[^./]+$/, '')
}

function warnUnknown(kind: MockKind, name: string, expected: string) {
  console.warn(
    `[nuxt-storybook] ${MOCK_CALLS[kind]}('${name}'): '${name}' is not ${expected}`,
  )
}

// MockNuxtImport('a')
// Const a = mockNuxtImport('a')
// Export const a = mockNuxtImport('a')
function topLevelExpressions(statement: Statement): Expression[] {
  switch (statement.type) {
    case 'ExpressionStatement': {
      return [unwrap(statement.expression)]
    }
    case 'VariableDeclaration': {
      return statement.declarations.flatMap(({ init }) =>
        init ? [unwrap(init)] : [],
      )
    }
    case 'ExportNamedDeclaration': {
      return statement.declaration
        ? topLevelExpressions(statement.declaration)
        : []
    }
    default: {
      return []
    }
  }
}

// `mockNuxtImport(...) as Mock` and `(mockNuxtImport(...))`
function unwrap(expression: Expression): Expression {
  switch (expression.type) {
    case 'ParenthesizedExpression':
    case 'TSAsExpression':
    case 'TSSatisfiesExpression': {
      return unwrap(expression.expression)
    }
    default: {
      return expression
    }
  }
}

export function isFileCall(node: Expression): node is CallExpression {
  return node.type === 'CallExpression' && FILE_CALLS.has(calleeName(node))
}

function isMockCall(node: Expression): node is CallExpression {
  return node.type === 'CallExpression' && kindOf(calleeName(node)) !== null
}

export function calleeName(call: CallExpression): string {
  return call.callee.type === 'Identifier' ? call.callee.name : ''
}

function kindOf(callee: string): MockKind | null {
  return KINDS.find((kind) => MOCK_CALLS[kind] === callee) ?? null
}
