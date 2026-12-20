/**
 * Prepares the next release for the Release PR workflow.
 *
 * Usage: node .github/scripts/release-pr.ts
 * - `mode=pr`: bumps the packages, updates CHANGELOG.md and writes `body`.
 * - `mode=none`: nothing to release.
 */
import { execFileSync, execSync } from 'node:child_process'
import {
  appendFileSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const CHANGELOG = join(ROOT, 'CHANGELOG.md')
const VERSION_RE = /"version":\s*"([^"]*)"/
const FEAT_RE = /^feat(\([^)]*\))?!?:/

main()

function main() {
  // Re-runs and runs that lost a race must not overwrite a newer release PR
  const sha = process.env.GITHUB_SHA
  if (
    sha &&
    git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0] !== sha
  ) {
    console.log('main has moved on, a newer run handles the release PR')
    return output({ mode: 'none' })
  }

  const manifests = readdirSync(join(ROOT, 'packages'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(ROOT, 'packages', entry.name, 'package.json'))
  const versions = manifests.map(
    (file) => readFileSync(file, 'utf8').match(VERSION_RE)?.[1] ?? '',
  )
  const [current = ''] = versions
  if (!current || versions.some((version) => version !== current)) {
    throw new Error(
      `Expected one version across packages, got: ${versions.join(', ')}`,
    )
  }

  if (!tagExists(`v${current}`)) {
    console.log(`v${current} is not tagged yet, nothing to prepare`)
    return output({ mode: 'none' })
  }

  if (!/^\d+\.\d+\.\d+$/.test(current)) {
    console.log(`v${current} is a prerelease, prereleases are bumped by hand`)
    return output({ mode: 'none' })
  }

  const subjects = git('log', '--format=%s', `v${current}..HEAD`)
    .split('\n')
    .filter(Boolean)
  if (!subjects.length) return output({ mode: 'none' })

  const next = bump(
    current,
    subjects.some((subject) => FEAT_RE.test(subject)),
  )
  for (const file of manifests) {
    const content = readFileSync(file, 'utf8')
    writeFileSync(file, content.replace(VERSION_RE, `"version": "${next}"`))
  }

  const before = readFileSync(CHANGELOG, 'utf8')
  execSync(
    `pnpm dlx changelogen@catalog: --from v${current} --to HEAD -r ${next} --output CHANGELOG.md`,
    { cwd: ROOT, stdio: 'inherit' },
  )
  const section = insertedLines(before, readFileSync(CHANGELOG, 'utf8'))
  // changelogen catches its own errors and still exits 0
  if (!section.startsWith(`## v${next}`)) {
    throw new Error(
      `changelogen did not add a v${next} section to CHANGELOG.md`,
    )
  }

  const body = join(process.env.RUNNER_TEMP ?? tmpdir(), 'release-pr-body.md')
  writeFileSync(
    body,
    `This PR is kept up to date by the Release PR workflow. Merging it tags \`v${next}\` and publishes to npm.\n\n${section}\n`,
  )
  output({ mode: 'pr', version: next, body })
}

function git(...args: string[]) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
}

function tagExists(tag: string) {
  try {
    execFileSync('git', ['rev-parse', '-q', '--verify', `refs/tags/${tag}`], {
      cwd: ROOT,
      stdio: 'ignore',
    })
    return true
  } catch {
    return false
  }
}

function bump(version: string, minor: boolean) {
  const [major, minorPart, patch] = version.split('.').map(Number)
  return minor
    ? `${major}.${minorPart + 1}.0`
    : `${major}.${minorPart}.${patch + 1}`
}

function insertedLines(before: string, after: string) {
  const old = before.split('\n')
  const next = after.split('\n')
  let start = 0
  while (start < old.length && old[start] === next[start]) start++
  let end = 0
  while (
    end < old.length - start &&
    old[old.length - 1 - end] === next[next.length - 1 - end]
  ) {
    end++
  }
  return next
    .slice(start, next.length - end)
    .join('\n')
    .trim()
}

function output(values: Record<string, string>) {
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}`)
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`)
  }
  console.log(lines.join('\n'))
}
