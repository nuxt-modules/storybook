import type { StorybookConfig } from '../types'

type ViteFinalOptions = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

export async function readNamesOption(
  options: ViteFinalOptions,
  name: 'disabledModules' | 'storyHooks',
  items: string,
): Promise<string[] | undefined> {
  const framework = await options.presets.apply('framework')
  const names: unknown =
    typeof framework === 'string' ? undefined : framework.options?.[name]
  if (names === undefined) {
    return undefined
  }
  if (
    !Array.isArray(names) ||
    !names.every((entry) => typeof entry === 'string')
  ) {
    throw new TypeError(
      `[nuxt-storybook] The \`${name}\` option of the framework must be an array of ${items}`,
    )
  }
  return names
}
