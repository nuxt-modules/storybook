import type { IncomingMessage, ServerResponse } from 'node:http'
import { pathToFileURL } from 'node:url'
import { H3 } from 'h3'
import { toNodeHandler } from 'h3/node'
import { resolvePath } from 'mlly'
import { parseURL } from 'ufo'

export type NodeMiddleware = (
  req: IncomingMessage,
  res: ServerResponse,
  next: (error?: unknown) => void,
) => unknown

/** `nuxt.server`, as Nuxt sets it in dev: its Vite server, a Nitro v3 or a Nitro v2 dev server. */
export type NuxtDevServer =
  | { handler: NodeMiddleware }
  | { fetch: (request: Request) => Response | Promise<Response> }
  | { app: unknown }

export interface ServerTarget {
  /** Resolves once the Nuxt server answers requests. */
  handler: () => Promise<NodeMiddleware>
  matches: (path: string) => boolean
}

const UNSAFE_PATH_RE = /(?:^|\/)\.{1,2}(?:\/|$)|%2e|%2f|%5c|\\/i

/** Sends the requests matching a route of the Nuxt server to it, and the others to `next`. */
export function forwardServerRoutes(target: ServerTarget): NodeMiddleware {
  return (req, res, next) => {
    const path = parseURL(req.url).pathname
    // Dot segments and encoded separators could reach another route than the one matched
    if (
      UNSAFE_PATH_RE.test(path) ||
      !target.matches(new URL(path, 'http://localhost').pathname)
    ) {
      next()
      return
    }
    target.handler().then(
      (handler) => handler(req, withSeparateHeaders(res), next),
      (error: unknown) => next(error),
    )
  }
}

/**
 * Adapts `nuxt.server` to a Node middleware, the way `nuxi dev` does. Nitro v2 serves an h3 v1
 * app, run with the h3 of Nitro itself, resolved from `nitroDirs`.
 */
export async function toNodeMiddleware(
  server: NuxtDevServer,
  nitroDirs: string[],
): Promise<NodeMiddleware> {
  if ('handler' in server) {
    return server.handler
  }
  if ('fetch' in server) {
    const app = new H3().use((event) => server.fetch(event.req))
    return toNodeHandler(app)
  }
  const nitropack = await resolvePath('nitropack/package.json', {
    url: nitroDirs,
  })
  const h3: { toNodeListener: (app: unknown) => NodeMiddleware } = await import(
    pathToFileURL(await resolvePath('h3', { url: nitropack })).href
  )
  return h3.toNodeListener(server.app)
}

// srvx, under Nitro v3, passes `writeHead` its headers as a flat array, which the `compression`
// middleware of Storybook takes for pairs: the headers are set one by one instead
function withSeparateHeaders(res: ServerResponse): ServerResponse {
  const writeHead = res.writeHead.bind(res)
  res.writeHead = ((statusCode: number, ...args: unknown[]) => {
    const headers = args.at(-1)
    if (!Array.isArray(headers) || typeof headers[0] !== 'string') {
      return writeHead(statusCode, ...(args as []))
    }
    const set = new Set<string>()
    for (let index = 0; index < headers.length; index += 2) {
      const name = String(headers[index]).toLowerCase()
      const value = String(headers[index + 1])
      // The first value replaces one set before, such as by Storybook, the next ones add up
      if (set.has(name)) {
        res.appendHeader(name, value)
      } else {
        res.setHeader(name, value)
        set.add(name)
      }
    }
    return writeHead(statusCode, ...(args.slice(0, -1) as []))
  }) as ServerResponse['writeHead']
  return res
}
