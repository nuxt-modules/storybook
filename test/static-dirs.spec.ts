import { fileURLToPath } from 'node:url'
import { resolve } from 'pathe'
import type { Nuxt } from '@nuxt/schema'
import type { Nitro } from '../packages/storybook-addon/src/node/load-nuxt'
import { loadNuxtViteConfig } from '../packages/storybook-addon/src/node/load-nuxt'
import { withPublicDirs } from '../packages/storybook-addon/src/node/static-dirs'

const playgroundDir = fileURLToPath(new URL('../playground', import.meta.url))
const configDir = resolve(playgroundDir, '.storybook')
const publicDir = resolve(playgroundDir, 'public')

function mockApp(
  publicAssets: Nitro['options']['publicAssets'],
  baseURL = '/',
): [Nuxt, Nitro] {
  const nuxt = {
    options: { app: { baseURL }, buildDir: resolve(playgroundDir, '.nuxt') },
  } as unknown as Nuxt
  const nitro = { options: { publicAssets } } as unknown as Nitro
  return [nuxt, nitro]
}

describe(withPublicDirs, () => {
  it('serves the public directories of the app at its base URL', () => {
    const dirs = withPublicDirs(
      ['../stories'],
      ...mockApp(
        [
          { dir: publicDir },
          { baseURL: '/assets', dir: resolve(playgroundDir, 'components') },
        ],
        '/app/',
      ),
      configDir,
    )

    expect(dirs).toStrictEqual([
      '../stories',
      { from: publicDir, to: '/app/' },
      { from: resolve(playgroundDir, 'components'), to: '/app/assets' },
    ])
  })

  it('skips the listed, missing and build directories', () => {
    const dirs = withPublicDirs(
      ['../public:/elsewhere'],
      ...mockApp([
        { dir: publicDir },
        { dir: resolve(playgroundDir, 'missing') },
        { dir: resolve(playgroundDir, '.nuxt/dist/client') },
      ]),
      configDir,
    )

    expect(dirs).toStrictEqual(['../public:/elsewhere'])
  })

  it('skips the directories `main.ts` lists after the presets', () => {
    const dirs = withPublicDirs(
      [],
      ...mockApp([{ dir: publicDir }]),
      configDir,
      [{ from: '../public', to: '/' }],
    )

    expect(dirs).toStrictEqual([])
  })

  it(
    'lists the public directory of the playground',
    { timeout: 120_000 },
    async () => {
      const { nitro, nuxt } = await loadNuxtViteConfig(playgroundDir)

      expect(withPublicDirs([], nuxt, nitro, configDir)).toStrictEqual([
        { from: publicDir, to: '/' },
      ])
    },
  )
})
