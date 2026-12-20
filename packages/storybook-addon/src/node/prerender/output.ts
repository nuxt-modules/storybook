import { createHash } from 'node:crypto'
import { isAbsolute, relative, resolve } from 'pathe'
import { parseURL } from 'ufo'

/** The prerendered server routes of a static Storybook, keyed by the URL the preview requests. */
export type ServerRoutesManifest = Record<
  string,
  { contentType: string; file: string }
>

export const SERVER_ROUTES_MANIFEST = 'nuxt-server-routes.json'

const HASHED_DIR = '_nuxt-server-routes'

// Characters a Windows file name cannot hold, and those a URL would cut the file name at
const UNSAFE_PATH_RE = /[<>:"\\|?*#%\p{Cc}]/u

/**
 * The file of a prerendered route, relative to the Storybook output: its own path, so that
 * `<img src>` finds it on any static host, or a hashed name for a route a file cannot hold.
 */
export function outputFileOf(route: string): string {
  const { pathname, search } = parseURL(route)
  const path = decodePath(pathname)
  const segments = path?.split('/').slice(1) ?? []
  if (
    search ||
    !path ||
    path === `/${SERVER_ROUTES_MANIFEST}` ||
    segments.some(
      (segment) =>
        !segment ||
        segment === '.' ||
        segment === '..' ||
        UNSAFE_PATH_RE.test(segment),
    )
  ) {
    return hashedFileOf(route)
  }
  return segments.join('/')
}

/** A Windows-safe file name of the route, in a directory of its own. */
export function hashedFileOf(route: string): string {
  return `${HASHED_DIR}/${createHash('sha256').update(route).digest('hex').slice(0, 16)}`
}

/** The absolute path of `file` in `outDir`, refusing one that would leave it. */
export function outputPathOf(outDir: string, file: string): string {
  const path = resolve(outDir, file)
  const inside = relative(outDir, path)
  if (!inside || inside.startsWith('..') || isAbsolute(inside)) {
    throw new Error(
      `[nuxt-storybook] Cannot write the prerendered route file '${file}' out of '${outDir}'`,
    )
  }
  return path
}

function decodePath(pathname: string): string | undefined {
  try {
    return decodeURI(pathname)
  } catch {
    return undefined
  }
}
