/**
 * Overrides `nuxt` and its `@nuxt/*` packages with the version pinned in the `nuxt<major>` pnpm catalog.
 *
 * Usage: node .github/scripts/use-nuxt.mjs <major> [workspace-file]
 * `workspace-file` defaults to this repo's pnpm-workspace.yaml, and is created if missing.
 *
 * Usage: node .github/scripts/use-nuxt.mjs --cli-version
 * Prints the `@nuxt/cli` version pinned in this repo's pnpm-lock.yaml instead.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const REPO_WORKSPACE = new URL('../../pnpm-workspace.yaml', import.meta.url)
const REPO_LOCKFILE = new URL('../../pnpm-lock.yaml', import.meta.url)
/** Must all come from the same Nuxt build, else Nuxt and our modules load different `@nuxt/kit`s. */
const NUXT_PACKAGES = [
  'nuxt',
  '@nuxt/kit',
  '@nuxt/schema',
  '@nuxt/vite-builder',
]

const [major, target = REPO_WORKSPACE] = process.argv.slice(2)
if (major === '--cli-version') {
  console.log(readLockedNuxtCli(readFileSync(REPO_LOCKFILE, 'utf8')))
  process.exit(0)
}
if (!/^\d+$/.test(major ?? '')) {
  console.error(
    'Usage: node .github/scripts/use-nuxt.mjs <major> [workspace-file]\n' +
      '       node .github/scripts/use-nuxt.mjs --cli-version',
  )
  process.exit(1)
}

const nuxtSpec = readCatalogNuxt(
  readFileSync(REPO_WORKSPACE, 'utf8'),
  `nuxt${major}`,
)
const overrides = NUXT_PACKAGES.map(
  (name) => `  '${name}': ${packageSpec(name, nuxtSpec)}`,
).join('\n')

const workspace = existsSync(target) ? readFileSync(target, 'utf8') : ''
if (/^ {2}'nuxt': /m.test(workspace)) {
  throw new Error(`${target} already overrides nuxt`)
}
writeFileSync(
  target,
  /^overrides:$/m.test(workspace)
    ? workspace.replace(/^overrides:$/m, `overrides:\n${overrides}`)
    : `${workspace.replace(/\n*$/, workspace ? '\n' : '')}overrides:\n${overrides}\n`,
)
console.log(`Using nuxt ${nuxtSpec}`)

/**
 * Reads the version of `@nuxt/cli` from the `packages` section of a pnpm lockfile.
 * @param {string} lockfile
 * @returns {string}
 */
function readLockedNuxtCli(lockfile) {
  const versions = new Set(
    Array.from(
      lockfile.matchAll(/^ {2}'@nuxt\/cli@([^'(]+)':\r?$/gm),
      (match) => match[1],
    ),
  )
  if (versions.size !== 1) {
    throw new Error(
      `Expected exactly one \`@nuxt/cli\` version in pnpm-lock.yaml, found: ${[...versions].join(', ') || 'none'}`,
    )
  }
  return [...versions][0]
}

/**
 * Reads the `nuxt` entry of a named catalog.
 * @param {string} workspace
 * @param {string} catalog
 * @returns {string}
 */
function readCatalogNuxt(workspace, catalog) {
  const match = new RegExp(`^ {2}${catalog}:\\n {4}nuxt: (.+)$`, 'm').exec(
    workspace,
  )
  if (!match) {
    throw new Error(
      `Could not find \`catalogs.${catalog}.nuxt\` in pnpm-workspace.yaml`,
    )
  }
  return match[1]
}

/**
 * The spec of `name` from the same build as `nuxtSpec`: nightlies publish every package as `<name>-nightly`.
 * @param {string} name
 * @param {string} nuxtSpec e.g. `5.0.0` or `npm:nuxt-nightly@5.0.0-2611301344-d5833b1`
 * @returns {string}
 */
function packageSpec(name, nuxtSpec) {
  const alias = /^npm:nuxt(-nightly)?@(.+)$/.exec(nuxtSpec)
  return alias ? `npm:${name}${alias[1] ?? ''}@${alias[2]}` : nuxtSpec
}
