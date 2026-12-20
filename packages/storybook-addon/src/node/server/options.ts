import type { StorybookConfig } from '../../types'

type ViteFinalOptions = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

export interface ResolvedServerOptions {
  prerender:
    | false
    | {
        /** Asked for, with `server: true` or a `prerender` value, rather than on by default. */
        explicit: boolean
        routes?: string[]
      }
  routes?: string[]
}

/** Reads the `server` option of the framework, on by default, `undefined` when turned off. */
export async function readServerOption(
  options: ViteFinalOptions,
): Promise<ResolvedServerOptions | undefined> {
  const framework = await options.presets.apply('framework')
  return normalizeServerOption(
    typeof framework === 'string' ? undefined : framework.options?.server,
  )
}

export function normalizeServerOption(
  value: unknown,
): ResolvedServerOptions | undefined {
  if (value === false) {
    return undefined
  }
  if (value === undefined || value === true) {
    return { prerender: { explicit: value === true } }
  }
  if (!isRecord(value)) {
    throw invalidOption('`server`', 'a boolean or an object')
  }
  const { prerender, routes } = value
  if (routes !== undefined && !isStringArray(routes)) {
    throw invalidOption('`server.routes`', 'an array of route patterns')
  }
  if (prerender === undefined || prerender === true) {
    return {
      prerender: { explicit: prerender === true },
      ...(routes && { routes }),
    }
  }
  if (prerender === false) {
    return { prerender: false, ...(routes && { routes }) }
  }
  if (
    !isRecord(prerender) ||
    (prerender.routes !== undefined && !isStringArray(prerender.routes))
  ) {
    throw invalidOption(
      '`server.prerender`',
      'a boolean or an object with an array of `routes`',
    )
  }
  return {
    prerender: {
      explicit: true,
      ...(prerender.routes && { routes: prerender.routes }),
    },
    ...(routes && { routes }),
  }
}

function invalidOption(name: string, expected: string): TypeError {
  return new TypeError(
    `[nuxt-storybook] The ${name} option of the framework must be ${expected}`,
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === 'string')
  )
}
