import { joinURL } from 'ufo'

/** The parts of a Nitro handler that place it, Nitro v2 and v3 alike. */
export interface NitroHandlerRoute {
  middleware?: boolean
  route?: string
}

/** The parts of a Nitro instance that list its routes, Nitro v2 and v3 alike. */
export interface NitroRoutes {
  options: {
    /** What the prerenderer builds from, with the handlers modules add for the prerender only. */
    _config?: { handlers?: NitroHandlerRoute[] }
    baseURL: string
    devHandlers: NitroHandlerRoute[]
    handlers: NitroHandlerRoute[]
  }
  scannedHandlers: NitroHandlerRoute[]
}

// `:name`, `:name(\\d+)` or `*`, alone or in a segment such as `:name.json`
const PARAM_RE = /:[A-Za-z_][\w-]*(?:\([^)]*\))?|\*/

const PARAM_MODIFIER_RE = /^:[A-Za-z_][\w-]*(?:\([^)]*\))?([?+*])$/

const DYNAMIC_RE = /[:*]/

// The dev tooling of Nuxt, such as the channel echoing the browser console in the terminal
const NUXT_DEV_SEGMENTS = new Set(['__nuxt_dev__', '.well-known'])

/**
 * The route patterns of a Nitro instance answering the requests of the stories: its server
 * handlers and dev handlers with a static first segment, never its middleware, catch-alls nor
 * Nuxt dev tooling. `routes` replaces them.
 */
export function nitroRoutes(nitro: NitroRoutes, routes?: string[]): string[] {
  const { _config, baseURL, devHandlers, handlers } = nitro.options
  if (routes) {
    return routes.map((route) => joinURL(baseURL, route))
  }
  const own = [
    ...handlers,
    ...(_config?.handlers ?? []),
    ...nitro.scannedHandlers,
  ].flatMap(specificRoute)
  return [
    ...new Set([
      ...own.map((route) => joinURL(baseURL, route)),
      // Nitro's dev server mounts its dev handlers outside of the base URL
      ...devHandlers.flatMap(specificRoute),
    ]),
  ]
}

/** Matches a path against Nitro route patterns, such as `/api/users/:id`, `/api/*` or `/_ipx/**`. */
export function createRouteMatcher(
  patterns: string[],
): (path: string) => boolean {
  const regexps = patterns.map(compileRoutePattern)
  return (path) => regexps.some((regexp) => regexp.test(path))
}

function compileRoutePattern(pattern: string): RegExp {
  let source = ''
  for (const segment of pattern.split('/').filter(Boolean)) {
    // `**` and `**:name` match the rest of the path, if any
    if (segment.startsWith('**')) {
      return new RegExp(`^${source}(?:/.*)?$`)
    }
    // `:name?`, `:name+` and `:name*` match zero or one, one or more, or any segments
    const modifier = PARAM_MODIFIER_RE.exec(segment)?.[1]
    source += modifier
      ? `(?:/[^/]+)${modifier}`
      : `/${segment.split(PARAM_RE).map(escape).join('[^/]+')}`
  }
  return new RegExp(`^${source}/?$`)
}

function specificRoute({ middleware, route }: NitroHandlerRoute): string[] {
  const first = route?.split('/').find(Boolean)
  return middleware ||
    !first ||
    DYNAMIC_RE.test(first) ||
    NUXT_DEV_SEGMENTS.has(first)
    ? []
    : [route!]
}

function escape(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
}
