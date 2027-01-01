import { NodeTypes } from '@vue/compiler-dom'
import { parseSync } from 'oxc-parser'
import type {
  AttributeNode,
  DirectiveNode,
  TemplateChildNode,
} from '@vue/compiler-dom'
import type { Expression } from 'oxc-parser'
import { calleeName, findCalls, hasFileCall, isFileCall } from '../calls'

const FOR_ALIAS_RE = /^.*?\s(?:in|of)\s/s

/** A hook set in the template, like `:play="click"`. */
interface TemplateHook {
  /** The expression, or `undefined` for the `:play` shorthand. */
  content?: string
  end: number
  name: string
  start: number
}

/** The hooks of the stories, which the addon only reads at the root of the template. */
export function getTemplateHooks(
  nodes: TemplateChildNode[],
  hooks: string[],
): TemplateHook[] {
  return nodes.flatMap((node) =>
    node.type === NodeTypes.ELEMENT
      ? node.props.flatMap((prop) => getTemplateHook(prop, hooks))
      : [],
  )
}

function getTemplateHook(
  prop: AttributeNode | DirectiveNode,
  hooks: string[],
): TemplateHook[] {
  if (
    prop.type !== NodeTypes.DIRECTIVE ||
    prop.name !== 'bind' ||
    prop.arg?.type !== NodeTypes.SIMPLE_EXPRESSION ||
    !prop.arg.isStatic
  ) {
    return []
  }
  const name = camelize(prop.arg.content)
  if (!hooks.includes(name)) {
    return []
  }
  const { exp } = prop
  if (!exp) {
    const end = prop.loc.end.offset
    return [{ end, name, start: end }]
  }
  if (exp.type !== NodeTypes.SIMPLE_EXPRESSION) {
    return []
  }
  return [
    {
      content: exp.content,
      end: exp.loc.end.offset,
      name,
      start: exp.loc.start.offset,
    },
  ]
}

// Calls only: a comment or a text of the template can name these functions
export function findTemplateCall(
  nodes: TemplateChildNode[],
  file: string,
): string | undefined {
  for (const content of getTemplateExpressions(nodes).filter(hasFileCall)) {
    // An expression, or the statements of a handler like `@click="a(); b()"`
    for (const code of [`(${content})`, content]) {
      const { errors, program } = parseSync(`${file}.ts`, code)
      const [call] = errors.length > 0 ? [] : findCalls(program, isFileCall)
      if (call) {
        return calleeName(call)
      }
    }
  }
  return undefined
}

/** All the expressions of the template. */
function getTemplateExpressions(nodes: TemplateChildNode[]): string[] {
  return nodes.flatMap((node) => {
    if (node.type === NodeTypes.INTERPOLATION) {
      return node.content.type === NodeTypes.SIMPLE_EXPRESSION
        ? [node.content.content]
        : []
    }
    if (node.type !== NodeTypes.ELEMENT) {
      return []
    }
    const found = node.props.flatMap((prop) => {
      if (
        prop.type !== NodeTypes.DIRECTIVE ||
        prop.exp?.type !== NodeTypes.SIMPLE_EXPRESSION
      ) {
        return []
      }
      const { content } = prop.exp
      // The list of `v-for="item in list"`
      return [prop.name === 'for' ? content.replace(FOR_ALIAS_RE, '') : content]
    })
    return [...found, ...getTemplateExpressions(node.children)]
  })
}

/** Parses an expression of the template, given in parentheses. */
export function parseExpression(
  code: string,
  file: string,
): Expression | undefined {
  const { errors, program } = parseSync(`${file}.ts`, code)
  const [statement] = program.body
  if (errors.length > 0 || statement?.type !== 'ExpressionStatement') {
    return undefined
  }
  const { expression } = statement
  return expression.type === 'ParenthesizedExpression'
    ? expression.expression
    : expression
}

function camelize(name: string): string {
  return name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())
}
