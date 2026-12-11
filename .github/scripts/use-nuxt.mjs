/**
 * Overrides `nuxt` and its `@nuxt/*` packages with the version pinned in the `nuxt<major>` pnpm catalog.
 *
 * Usage: node .github/scripts/use-nuxt.mjs <major> [workspace-file]
 * `workspace-file` defaults to this repo's pnpm-workspace.yaml, and is created if missing.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const REPO_WORKSPACE = new URL('../../pnpm-workspace.yaml', import.meta.url)
/** Must all come from the same Nuxt build, else Nuxt and our modules load different `@nuxt/kit`s. */
const NUXT_PACKAGES = [
  'nuxt',
  '@nuxt/kit',
  '@nuxt/schema',
  '@nuxt/vite-builder',
]

const [major, target = REPO_WORKSPACE] = process.argv.slice(2)
if (!/^\d+$/.test(major ?? '')) {
  console.error(
    'Usage: node .github/scripts/use-nuxt.mjs <major> [workspace-file]',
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
