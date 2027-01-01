import { readFile, stat } from 'node:fs/promises'
import { normalize, resolve } from 'pathe'
import {
  SCRIPT_FILE_RE,
  VUE_STORY_FILE_RE,
  findMockCalls,
  hasFileCall,
} from './calls'
import type { MockedNames } from './calls'
import { findVueMockCalls } from './vue-sfc-tools'
import type { StorybookConfig } from '../../types.d'

type ViteFinalOptions = Parameters<NonNullable<StorybookConfig['viteFinal']>>[1]

type StoriesEntry = Extract<
  NonNullable<StorybookConfig['stories']>,
  unknown[]
>[number]

// Storybook's default for story entries without `files`
const DEFAULT_STORY_FILES = '**/*.@(mdx|stories.@(js|jsx|mjs|ts|tsx))'

/** Reads the names the story files mock. */
export async function readMockedNames(
  options: ViteFinalOptions,
): Promise<MockedNames> {
  const files = await listStoryFiles(options)
  const calls = await Promise.all(
    files.map(async (file) => {
      const code = await readFile(file, 'utf8')
      if (!hasFileCall(code)) {
        return []
      }
      const found = VUE_STORY_FILE_RE.test(file)
        ? await findVueMockCalls(code, file)
        : findMockCalls(code, file)
      return found.map(({ kind, name }) => ({ file, kind, name }))
    }),
  )
  const components = calls.flat().filter((call) => call.kind === 'components')
  const imports = calls.flat().filter((call) => call.kind === 'imports')
  return {
    components: components.map(({ file, name }) => ({ file, name })),
    imports: [...new Set(imports.map(({ name }) => name))],
  }
}

async function listStoryFiles(options: ViteFinalOptions): Promise<string[]> {
  const { resolveFiles } = await import('@nuxt/kit')
  const { configDir } = options
  const entries = await options.presets.apply<StoriesEntry[]>(
    'stories',
    [],
    options,
  )
  const files = await Promise.all(
    entries.map(async (entry) => {
      if (typeof entry !== 'string') {
        const directory = resolve(configDir, entry.directory)
        return resolveFiles(directory, entry.files ?? DEFAULT_STORY_FILES)
      }
      // A plain directory, like `../src`, means its default story files
      const directory = resolve(configDir, entry)
      return (await isDirectory(directory))
        ? resolveFiles(directory, DEFAULT_STORY_FILES)
        : resolveFiles(configDir, entry)
    }),
  )
  return files
    .flat()
    .filter((file) => SCRIPT_FILE_RE.test(file) || VUE_STORY_FILE_RE.test(file))
    .map((file) => normalize(file))
}

function isDirectory(path: string): Promise<boolean> {
  return stat(path).then(
    (stats) => stats.isDirectory(),
    () => false,
  )
}
