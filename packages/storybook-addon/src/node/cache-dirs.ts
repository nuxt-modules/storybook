import { rmSync } from 'node:fs'
import { readdir, rm } from 'node:fs/promises'
import { resolve } from 'pathe'

// Apart from the `.nuxt` and `.output` of the app, which a running `nuxt dev` may use
export const CACHE_DIR = 'node_modules/.cache/storybook-nuxt'

// `<kind>-<pid>-<count>`
const INSTANCE_DIR_RE = /^[a-z-]+-(\d+)-\d+$/

/**
 * A cache directory of its own for a Nuxt this process runs, so that two Storybooks, or a build next
 * to `storybook dev`, never share one. It goes when the process exits, those of ended processes on the next call.
 */
export async function instanceCacheDir(
  root: string,
  kind: string,
): Promise<string> {
  const cacheDir = resolve(root, CACHE_DIR)
  await removeEndedInstanceDirs(cacheDir)
  const dir = resolve(cacheDir, `${kind}-${process.pid}-${++instances}`)
  if (exitDirs.size === 0) {
    process.once('exit', () => {
      for (const exitDir of exitDirs) {
        rmSync(exitDir, { force: true, recursive: true })
      }
    })
  }
  exitDirs.add(dir)
  return dir
}

export async function removeCacheDir(dir: string): Promise<void> {
  exitDirs.delete(dir)
  await rm(dir, { force: true, recursive: true }).catch(() => {})
}

let instances = 0

const exitDirs = new Set<string>()

async function removeEndedInstanceDirs(cacheDir: string): Promise<void> {
  const names = await readdir(cacheDir).catch(() => [])
  await Promise.all(
    names.map(async (name) => {
      const pid = Number(INSTANCE_DIR_RE.exec(name)?.[1])
      if (pid && pid !== process.pid && !isRunning(pid)) {
        await rm(resolve(cacheDir, name), {
          force: true,
          recursive: true,
        }).catch(() => {})
      }
    }),
  )
}

function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    // The process runs, as another user
    return (error as NodeJS.ErrnoException).code === 'EPERM'
  }
}
