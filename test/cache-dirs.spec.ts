// @vitest-environment node

import { mkdir, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'pathe'
import {
  CACHE_DIR,
  instanceCacheDir,
  removeCacheDir,
} from '../packages/storybook-addon/src/node/cache-dirs'

// Far above the process ids the system hands out
const ENDED_PID = 2 ** 30

let root: string

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'nuxt-storybook-cache-'))
})

afterEach(async () => {
  await rm(root, { force: true, recursive: true })
})

describe(instanceCacheDir, () => {
  it('gives each Nuxt of the process a directory of its own', async () => {
    const dirs = await Promise.all([
      instanceCacheDir(root, 'dev'),
      instanceCacheDir(root, 'dev'),
      instanceCacheDir(root, 'build'),
    ])

    expect(new Set(dirs).size).toBe(3)
    for (const dir of dirs) {
      expect(dir.startsWith(join(root, CACHE_DIR))).toBe(true)
      expect(dir).toContain(`-${process.pid}-`)
    }
  })

  it('removes the directories of ended processes, and its own on demand', async () => {
    const cacheDir = join(root, CACHE_DIR)
    await mkdir(join(cacheDir, `dev-${ENDED_PID}-1`), { recursive: true })
    await mkdir(join(cacheDir, `dev-${process.pid}-0`), { recursive: true })
    await mkdir(join(cacheDir, 'unrelated'), { recursive: true })

    const dir = await instanceCacheDir(root, 'dev')
    await mkdir(dir, { recursive: true })

    expect((await readdir(cacheDir)).toSorted()).toStrictEqual(
      [`dev-${process.pid}-0`, dir.split('/').at(-1)!, 'unrelated'].toSorted(),
    )
    await removeCacheDir(dir)
    expect(await readdir(cacheDir)).not.toContain(dir.split('/').at(-1))
  })
})
