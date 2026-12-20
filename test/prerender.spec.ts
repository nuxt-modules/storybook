// @vitest-environment node

import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'pathe'
import { loadNuxtViteConfig } from '../packages/storybook-addon/src/node/load-nuxt'
import {
  collectServerRoutes,
  hasChromium,
  loadChromium,
  serverRouteOf,
  srcsetUrls,
} from '../packages/storybook-addon/src/node/prerender/collect'
import { prerenderRoutes } from '../packages/storybook-addon/src/node/prerender'
import {
  prerenderServerRoutes,
  writeRouteFile,
} from '../packages/storybook-addon/src/node/prerender/nitro'
import {
  SERVER_ROUTES_MANIFEST,
  hashedFileOf,
  outputFileOf,
  outputPathOf,
} from '../packages/storybook-addon/src/node/prerender/output'
import { createRouteMatcher } from '../packages/storybook-addon/src/node/server/routes'
import { withPrerenderedRoutes } from '../packages/storybook-addon/src/runtime/endpoints/prerendered'

const fixtureDir = fileURLToPath(
  new URL('./fixtures/server-prerender', import.meta.url),
)

const JSON_TYPE = expect.stringMatching(/^application\/json\b/) as string

const IPX_ROUTE = '/_ipx/w_32&f_webp/landscape.jpg'

describe(srcsetUrls, () => {
  it('lists the URL of each candidate', () => {
    expect(
      srcsetUrls(
        '/_ipx/w_64/a.jpg 64w,/_ipx/w_128/a.jpg 128w, /_ipx/w_256/a.jpg  2x , /b.jpg',
      ),
    ).toStrictEqual([
      '/_ipx/w_64/a.jpg',
      '/_ipx/w_128/a.jpg',
      '/_ipx/w_256/a.jpg',
      '/b.jpg',
    ])
    expect(srcsetUrls('')).toStrictEqual([])
  })
})

describe(serverRouteOf, () => {
  const matches = createRouteMatcher(['/api/**', '/_ipx/**'])

  it('keeps the query of a same-origin server route', () => {
    expect(
      serverRouteOf(
        'http://127.0.0.1:1/api/users?page=2',
        'http://127.0.0.1:1',
        matches,
      ),
    ).toBe('/api/users?page=2')
    expect(serverRouteOf(IPX_ROUTE, 'http://127.0.0.1:1', matches)).toBe(
      IPX_ROUTE,
    )
  })

  it('skips the other URLs', () => {
    for (const url of [
      'https://example.com/api/users',
      'http://127.0.0.1:1/iframe.html',
      'http://127.0.0.1:1/landscape.jpg',
    ]) {
      expect(serverRouteOf(url, 'http://127.0.0.1:1', matches)).toBeUndefined()
    }
  })
})

describe('the Playwright of the prerender', () => {
  it('fails the build when no Playwright package resolves', async () => {
    await expect(
      loadChromium('/app', () => Promise.reject(new Error('Not found'))),
    ).rejects.toThrow(
      "[nuxt-storybook] Prerendering the server routes runs the stories in Chromium with Playwright, which could not be found from '/app'. Install `playwright` and its browser with `npx playwright install chromium`, or set `server: { prerender: false }` in the framework options.",
    )
  })

  it('fails the build when Chromium cannot launch', async () => {
    const outDir = await mkdtemp(join(tmpdir(), 'nuxt-storybook-collect-'))
    try {
      await expect(
        collectServerRoutes({
          chromium: {
            launch: () => Promise.reject(new Error("Executable doesn't exist")),
          },
          fallbackDirs: [],
          matches: () => true,
          outDir,
          root: outDir,
        }),
      ).rejects.toThrow(
        '[nuxt-storybook] Could not launch Chromium to collect the server routes of the stories. Install it with `npx playwright install chromium`, or set `server: { prerender: false }` in the framework options.',
      )
    } finally {
      await rm(outDir, { force: true, recursive: true })
    }
  })
})

describe(hasChromium, () => {
  it('finds the Chromium of Playwright only once installed', async () => {
    const chromium = (executablePath: string) => async () => ({
      executablePath: () => executablePath,
      launch: () => Promise.reject(new Error('unused')),
    })

    await expect(hasChromium('/app', chromium(fixtureDir))).resolves.toBe(true)
    await expect(
      hasChromium('/app', chromium(resolve(fixtureDir, 'missing'))),
    ).resolves.toBe(false)
    await expect(
      hasChromium('/app', () => Promise.reject(new Error('no playwright'))),
    ).resolves.toBe(false)
  })
})

describe(outputFileOf, () => {
  it('keeps the path of a route, `&` included', () => {
    expect(outputFileOf(IPX_ROUTE)).toBe('_ipx/w_32&f_webp/landscape.jpg')
    expect(outputFileOf('/api/users')).toBe('api/users')
    expect(outputFileOf('/images/my%20photo.jpg')).toBe('images/my photo.jpg')
  })

  it('hashes the routes a file cannot hold', () => {
    for (const route of [
      '/api/users?page=2',
      '/api/../secret',
      '/api/users/',
      '/a:b',
      '/a%3Fb',
    ]) {
      expect(outputFileOf(route)).toMatch(/^_nuxt-server-routes\/[\da-f]{16}$/)
    }
    expect(outputFileOf('/api/users?page=2')).not.toBe(
      outputFileOf('/api/users?page=3'),
    )
  })

  it('refuses a path out of the output', () => {
    expect(() => outputPathOf('/out', '../secret')).toThrow(
      "[nuxt-storybook] Cannot write the prerendered route file '../secret' out of '/out'",
    )
    expect(outputPathOf('/out', 'api/users')).toBe('/out/api/users')
  })
})

describe(writeRouteFile, () => {
  let outDir: string

  beforeEach(async () => {
    outDir = await mkdtemp(join(tmpdir(), 'nuxt-storybook-route-files-'))
  })

  afterEach(async () => {
    await rm(outDir, { force: true, recursive: true })
  })

  it('never writes over a file of Storybook', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await writeFile(join(outDir, 'iframe.html'), 'storybook')

    await expect(
      writeRouteFile(outDir, '/iframe.html', Buffer.from('route')),
    ).resolves.toBeUndefined()
    await expect(readFile(join(outDir, 'iframe.html'), 'utf8')).resolves.toBe(
      'storybook',
    )
    expect(warn).toHaveBeenCalledWith(
      "[nuxt-storybook] Skipped the server route '/iframe.html': 'iframe.html' is already in the Storybook output",
    )
    warn.mockRestore()
  })

  it.each([
    ['/api/users', '/api/users/1'],
    ['/api/users/1', '/api/users'],
  ])('writes %s, then %s to a hashed file', async (first, second) => {
    await expect(
      writeRouteFile(outDir, first, Buffer.from('first')),
    ).resolves.toBe(first.slice(1))
    await expect(
      writeRouteFile(outDir, second, Buffer.from('second')),
    ).resolves.toBe(hashedFileOf(second))
    await expect(
      readFile(join(outDir, hashedFileOf(second)), 'utf8'),
    ).resolves.toBe('second')
  })
})

describe(prerenderRoutes, () => {
  it('places the listed routes under the app base URL', () => {
    expect(
      prerenderRoutes(
        ['/app/api/users', '/app/_ipx/w_32/a.jpg'],
        ['/api/users', '/api/users?page=2'],
        '/app/',
      ),
    ).toStrictEqual([
      '/app/_ipx/w_32/a.jpg',
      '/app/api/users',
      '/app/api/users?page=2',
    ])
  })
})

describe(withPrerenderedRoutes, () => {
  const manifestUrl = new URL(
    'http://localhost/storybook/nuxt-server-routes.json',
  )
  const baseFetch = vi.fn<typeof fetch>(async (input) => {
    const url = String(input)
    if (url === manifestUrl.href) {
      return Response.json({
        '/api/users?page=2': {
          contentType: 'application/json',
          file: '_nuxt-server-routes/abc',
        },
      })
    }
    return new Response(url.endsWith('/abc') ? '["Ada"]' : 'network', {
      headers: { 'content-type': 'application/octet-stream' },
    })
  })

  beforeEach(() => {
    vi.stubGlobal('location', new URL('http://localhost/storybook/iframe.html'))
    baseFetch.mockClear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('answers a prerendered route from its file, with its content type', async () => {
    const response = await withPrerenderedRoutes(
      baseFetch,
      manifestUrl,
    )('/api/users?page=2')

    expect(response.headers.get('content-type')).toBe('application/json')
    await expect(response.json()).resolves.toStrictEqual(['Ada'])
    expect(String(baseFetch.mock.calls.at(-1)?.[0])).toBe(
      'http://localhost/storybook/_nuxt-server-routes/abc',
    )
  })

  it('passes the other requests on', async () => {
    const fetchRoute = withPrerenderedRoutes(baseFetch, manifestUrl)

    for (const [input, init] of [
      ['/api/users', undefined],
      ['/api/users?page=2', { method: 'POST' }],
      ['https://example.com/api/users?page=2', undefined],
    ] as const) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- one request at a time
      await expect((await fetchRoute(input, init)).text()).resolves.toBe(
        'network',
      )
      expect(baseFetch).toHaveBeenLastCalledWith(input, init)
    }
  })

  it('passes everything on without a manifest', async () => {
    baseFetch.mockResolvedValueOnce(new Response('', { status: 404 }))
    const fetchRoute = withPrerenderedRoutes(baseFetch, manifestUrl)

    await expect((await fetchRoute('/api/users?page=2')).text()).resolves.toBe(
      'network',
    )
  })
})

describe('the prerender of a Nuxt app deployed to Cloudflare', () => {
  // The build directories the Nuxt loads write into the fixture
  afterAll(async () => {
    await Promise.all(
      ['.nuxt', 'node_modules'].map((dir) =>
        rm(resolve(fixtureDir, dir), { force: true, recursive: true }),
      ),
    )
  })

  it(
    'lists the static IPX route of the app configuring it for its static Storybook',
    { timeout: 300_000 },
    async () => {
      // As `storybook build` sets them
      vi.stubEnv('STORYBOOK', 'true')
      vi.stubEnv('NODE_ENV', 'production')
      try {
        const { nitro } = await loadNuxtViteConfig(
          fixtureDir,
          false,
          [],
          'prerender',
        )

        expect(
          nitro?.options._config?.handlers?.map(({ route }) => route),
        ).toContain('/_ipx/**')
      } finally {
        vi.unstubAllEnvs()
      }
    },
  )

  it('writes the manifest without routes', async () => {
    const outDir = await mkdtemp(join(tmpdir(), 'nuxt-storybook-no-routes-'))
    try {
      await prerenderServerRoutes({
        disabledModules: [],
        matches: () => true,
        outDir,
        root: fixtureDir,
        routes: [],
      })

      await expect(
        readFile(join(outDir, SERVER_ROUTES_MANIFEST), 'utf8'),
      ).resolves.toBe('{}')
    } finally {
      await rm(outDir, { force: true, recursive: true })
    }
  })

  it(
    'writes the given routes alone into the output, with their manifest',
    { timeout: 300_000 },
    async () => {
      const warn = vi.spyOn(console, 'warn')
      const outDir = await mkdtemp(join(tmpdir(), 'nuxt-storybook-prerender-'))
      try {
        const manifest = await prerenderServerRoutes({
          disabledModules: [],
          matches: createRouteMatcher(['/api/hello', '/_ipx/**']),
          outDir,
          root: fixtureDir,
          // `/api/missing` would get the page of the app renderer
          routes: [
            '/api/hello',
            '/api/hello?name=ada',
            IPX_ROUTE,
            '/api/missing',
          ],
        })

        expect(warn).toHaveBeenCalledWith(
          "[nuxt-storybook] Skipped prerendering '/api/missing': no server route of the Nuxt app answers it",
        )

        const hashed = outputFileOf('/api/hello?name=ada')
        expect(manifest).toStrictEqual({
          // Nitro v3 adds the charset
          '/api/hello': { contentType: JSON_TYPE, file: 'api/hello' },
          '/api/hello?name=ada': {
            contentType: JSON_TYPE,
            file: hashed,
          },
          [IPX_ROUTE]: {
            contentType: 'image/webp',
            file: '_ipx/w_32&f_webp/landscape.jpg',
          },
        })
        expect(
          (await readdir(outDir, { recursive: true }))
            .map((file) => file.replaceAll('\\', '/'))
            .toSorted(),
        ).toStrictEqual(
          [
            '_ipx',
            '_ipx/w_32&f_webp',
            '_ipx/w_32&f_webp/landscape.jpg',
            '_nuxt-server-routes',
            hashed,
            'api',
            'api/hello',
            SERVER_ROUTES_MANIFEST,
          ].toSorted(),
        )
        expect(
          JSON.parse(await readFile(join(outDir, 'api/hello'), 'utf8')),
        ).toStrictEqual({ hello: 'storybook' })
        const webp = await readFile(join(outDir, IPX_ROUTE))
        expect(webp.subarray(0, 4).toString()).toBe('RIFF')
        expect(webp.subarray(8, 12).toString()).toBe('WEBP')
        expect(
          JSON.parse(
            await readFile(join(outDir, SERVER_ROUTES_MANIFEST), 'utf8'),
          ),
        ).toStrictEqual(manifest)
        // Nothing of the app itself, nor in the app
        await expect(readdir(resolve(fixtureDir, '.output'))).rejects.toThrow(
          'ENOENT',
        )
        await expect(readdir(resolve(fixtureDir, 'dist'))).rejects.toThrow(
          'ENOENT',
        )
      } finally {
        warn.mockRestore()
        await rm(outDir, { force: true, recursive: true })
      }
    },
  )
})
