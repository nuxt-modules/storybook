import type { Nuxt, NuxtConfig } from '@nuxt/schema'
import { relative, resolve } from 'pathe'
import type { StorybookConfig } from '../../types'
import { readNamesOption } from '../framework-options'

type ModuleEntry = NonNullable<NuxtConfig['modules']>[number]
type ViteFinalOptions = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

const TEST_UTILS_MODULE_RE = /^@nuxt\/test-utils(?:\/module)?$/

export async function removeDisabledModules(
  nuxt: Nuxt,
  disabledModules: string[],
): Promise<void> {
  const { loadNuxtModuleInstance, resolveFiles } = await import('@nuxt/kit')

  const isEnabled = async (entry: ModuleEntry) => {
    const [module] = Array.isArray(entry) ? entry : [entry]
    if (!module) {
      return true
    }

    if (
      typeof module === 'string' &&
      (TEST_UTILS_MODULE_RE.test(module) || disabledModules.includes(module))
    ) {
      return false
    }

    const meta = await loadNuxtModuleInstance(module, nuxt).then(
      ({ nuxtModule }) => nuxtModule.getMeta?.(),
      () => undefined,
    )
    return (
      TEST_UTILS_MODULE_RE.test(meta?.name ?? '') || meta?.storybook !== false
    )
  }
  const filterModules = async <T extends ModuleEntry>(
    entries: T[],
    enabled: boolean,
  ) => {
    const results = await Promise.all(entries.map(isEnabled))
    return entries.filter((_, index) => results[index] === enabled)
  }

  const extensions = nuxt.options.extensions.join(',')
  nuxt.options.modules = await filterModules(nuxt.options.modules, true)
  await Promise.all(
    // oxlint-disable-next-line eslint/no-underscore-dangle
    nuxt.options._layers.map(async ({ config, cwd }) => {
      config.modules &&= await filterModules(config.modules, true)

      // Nuxt's resolveModules scans this directory, skipping the ignored files
      const dirs =
        config.rootDir === nuxt.options.rootDir ? nuxt.options.dir : config.dir
      const files = await resolveFiles(
        resolve(config.srcDir ?? cwd, dirs?.modules ?? 'modules'),
        [`*{${extensions}}`, `*/index{${extensions}}`],
      )
      for (const file of await filterModules(files, false)) {
        const pattern = `/${relative(config.rootDir ?? cwd, file)}`
        nuxt.options.ignore.push(pattern)
        nuxt._ignore?.add(pattern)
      }
    }),
  )
}

export function readDisabledModules(
  options: ViteFinalOptions,
): Promise<string[] | undefined> {
  return readNamesOption(options, 'disabledModules', 'module names')
}
