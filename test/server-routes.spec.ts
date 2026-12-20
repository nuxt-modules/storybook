import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'pathe'
import type { NuxtServer } from '../packages/storybook-addon/src/node/load-nuxt'
import { loadNuxtViteConfig } from '../packages/storybook-addon/src/node/load-nuxt'
import { readMockedNames } from '../packages/storybook-addon/src/node/mocks/calls'
import { mergeViteConfig } from '../packages/storybook-addon/src/node/vite-config'
import { serverRoutesPlugin } from '../packages/storybook-addon/src/node/plugins/server-routes'
import type {
  NodeMiddleware,
  NuxtDevServer,
} from '../packages/storybook-addon/src/node/server/forward'
import {
  forwardServerRoutes,
  toNodeMiddleware,
} from '../packages/storybook-addon/src/node/server/forward'
import { normalizeServerOption } from '../packages/storybook-addon/src/node/server/options'
import type { NitroRoutes } from '../packages/storybook-addon/src/node/server/routes'
import {
  createRouteMatcher,
  nitroRoutes,
} from '../packages/storybook-addon/src/node/server/routes'

interface H3v1 {
  createApp: () => { use: (route: string, handler: unknown) => unknown }
  eventHandler: (handler: () => unknown) => unknown
}

const playgroundDir = fileURLToPath(new URL('../playground', import.meta.url))

// Where Nuxt 4 resolves Nitro v2 from, as `nitro.options.nodeModulesDirs` lists it
const nitroDirs = [
  `${dirname(
    createRequire(
      createRequire(`${playgroundDir}/`).resolve('nuxt/package.json'),
    ).resolve('@nuxt/nitro-server/package.json'),
  )}/`,
]

async function expectForwarding(server: NuxtDevServer): Promise<void> {
  const handler = vi.fn<() => Promise<NodeMiddleware>>(() =>
    toNodeMiddleware(server, nitroDirs),
  )
  const app = await serve(
    forwardServerRoutes({ handler, matches: createRouteMatcher(['/api/**']) }),
  )
  try {
    expect(await app.get('/api/users?page=1')).toMatchObject({
      body: expect.stringMatching(/^from /),
      status: 200,
    })
    await expect(
      Promise.all(
        ['/iframe.html', '/index.json', '/sb-addons/x.js', '/nope'].map(
          app.get,
        ),
      ),
    ).resolves.toStrictEqual(Array(4).fill({ body: 'next', status: 418 }))
    expect(handler).toHaveBeenCalledOnce()
  } finally {
    await app.close()
  }
}

function nitropackPackage(): string | undefined {
  try {
    return createRequire(nitroDirs[0]!).resolve('nitropack/package.json')
  } catch {
    return undefined
  }
}

/** Answers the requests with `middleware`, then with 'next' when it passes them on. */
async function serve(middleware: NodeMiddleware) {
  const server = createServer((req, res) => {
    void middleware(req, res, () => {
      res.statusCode = 418
      res.end('next')
    })
  })
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const { port } = server.address() as AddressInfo
  return {
    close: () => new Promise((done) => server.close(done)),
    origin: `http://127.0.0.1:${port}`,
    get: async (path: string) => {
      const response = await fetch(`http://127.0.0.1:${port}${path}`)
      return { body: await response.text(), status: response.status }
    },
  }
}

function nitro(
  handlers: NitroRoutes['scannedHandlers'],
  baseURL = '/',
): NitroRoutes {
  return {
    options: { baseURL, devHandlers: [], handlers: [] },
    scannedHandlers: handlers,
  }
}

describe(normalizeServerOption, () => {
  it('is on by default, and prerenders by default', () => {
    expect(normalizeServerOption(undefined)).toStrictEqual({
      prerender: { explicit: false },
    })
    expect(normalizeServerOption({ routes: ['/api/**'] })).toStrictEqual({
      prerender: { explicit: false },
      routes: ['/api/**'],
    })
  })

  it('is off with false', () => {
    expect(normalizeServerOption(false)).toBeUndefined()
  })

  it('asks for the prerender with true or a prerender value', () => {
    expect(normalizeServerOption(true)).toStrictEqual({
      prerender: { explicit: true },
    })
    expect(normalizeServerOption({ prerender: true })).toStrictEqual({
      prerender: { explicit: true },
    })
    expect(
      normalizeServerOption({ prerender: { routes: ['/api/users'] } }),
    ).toStrictEqual({ prerender: { explicit: true, routes: ['/api/users'] } })
    expect(normalizeServerOption({ prerender: false })).toStrictEqual({
      prerender: false,
    })
  })

  it.each([
    ['server', 'yes'],
    ['server', ['/api']],
    ['server.routes', { routes: '/api/**' }],
    ['server.routes', { routes: [1] }],
    ['server.prerender', { prerender: 'yes' }],
    ['server.prerender', { prerender: { routes: '/api' } }],
  ])('rejects an invalid `%s`', (name, value) => {
    expect(() => normalizeServerOption(value)).toThrow(
      new TypeError(
        `[nuxt-storybook] The \`${name}\` option of the framework must be ${
          name === 'server'
            ? 'a boolean or an object'
            : name === 'server.routes'
              ? 'an array of route patterns'
              : 'a boolean or an object with an array of `routes`'
        }`,
      ),
    )
  })
})

describe(createRouteMatcher, () => {
  it.each([
    ['/api/users', '/api/users', true],
    ['/api/users', '/api/users/', true],
    ['/api/users', '/api/users/1', false],
    ['/api/users', '/api/user', false],
    ['/api/users/:id', '/api/users/1', true],
    ['/api/users/:id', '/api/users', false],
    ['/api/users/:id', '/api/users/1/posts', false],
    ['/api/*', '/api/users', true],
    ['/api/*', '/api/users/1', false],
    ['/_ipx/**', '/_ipx/w_64/profile.jpg', true],
    ['/_ipx/**', '/_ipx', true],
    ['/_ipx/**', '/_ipxx/a.jpg', false],
    ['/files/**:path', '/files/a/b.txt', true],
    ['/_i18n/:hash/:locale/messages.json', '/_i18n/x1/en/messages.json', true],
    ['/_i18n/:hash/:locale/messages.json', '/_i18n/x1/en/messagesXjson', false],
    ['/file.json', '/fileXjson', false],
    ['/api/users/:id?', '/api/users', true],
    ['/api/users/:id?', '/api/users/1', true],
    ['/api/users/:id?', '/api/users/1/posts', false],
    ['/files/:path+', '/files/a/b', true],
    ['/files/:path+', '/files', false],
    ['/files/:path*', '/files', true],
    ['/api/:user-id', '/api/42', true],
    ['/api/:id(\\d+)', '/api/12', true],
    ['/files/:name.json', '/files/a.json', true],
    ['/files/:name.json', '/files/a.txt', false],
  ])('matches %s against %s: %s', (pattern, path, matches) => {
    expect(createRouteMatcher([pattern])(path)).toBe(matches)
  })
})

describe(nitroRoutes, () => {
  it('lists the handler routes, never the middleware, renderer and catch-alls', () => {
    const routes = nitroRoutes({
      options: {
        baseURL: '/',
        devHandlers: [
          {},
          { route: '/__dev/**' },
          { route: '/.well-known/appspecific/com.chrome.devtools.json' },
        ],
        handlers: [
          { route: '/**' },
          { route: '/' },
          { route: '' },
          {},
          { route: '/:slug' },
          { route: '/*' },
          { route: '/**:all' },
          { route: '/_ipx/**' },
          { route: '/__nuxt_dev__/error/**' },
        ],
      },
      scannedHandlers: [
        { middleware: true, route: '/api' },
        { route: '/api/users' },
        { route: '/api/users' },
      ],
    })

    expect(routes).toStrictEqual(['/_ipx/**', '/api/users', '/__dev/**'])
  })

  it('forwards the Nuxt dev tooling only when listed', () => {
    expect(
      nitroRoutes(nitro([{ route: '/api/users' }]), ['/__nuxt_dev__/**']),
    ).toStrictEqual(['/__nuxt_dev__/**'])
  })

  it('lists the handlers Nitro only prerenders, such as `ipxStatic` ones', () => {
    const routes = nitroRoutes({
      ...nitro([]),
      options: {
        _config: { handlers: [{ route: '/_ipx/**' }] },
        baseURL: '/',
        devHandlers: [],
        handlers: [],
      },
    })

    expect(routes).toStrictEqual(['/_ipx/**'])
  })

  it('places the handler routes under the base URL', () => {
    expect(
      nitroRoutes(nitro([{ route: '/api/users' }], '/app/')),
    ).toStrictEqual(['/app/api/users'])
  })

  it('replaces the routes of Nitro with the given ones', () => {
    expect(
      nitroRoutes(nitro([{ route: '/api/users' }], '/app/'), ['/:slug']),
    ).toStrictEqual(['/app/:slug'])
  })
})

describe(forwardServerRoutes, () => {
  it.each<[string, () => NuxtDevServer]>([
    [
      'a Vite server',
      () => ({
        handler: (req, res, next) => {
          if (!req.url?.startsWith('/api/users')) {
            next()
            return
          }
          res.end('from vite')
        },
      }),
    ],
    [
      'a Nitro v3 dev server',
      () => ({ fetch: () => new Response('from nitro v3') }),
    ],
  ])(
    'forwards the server routes to %s, and passes the others on',
    async (_name, devServer) => {
      expect.hasAssertions()
      await expectForwarding(devServer())
    },
  )

  it('forwards the server routes to a Nitro v2 dev server, and passes the others on', async ({
    skip,
  }) => {
    if (!nitropackPackage()) {
      skip('Nuxt 5 installs no Nitro v2, whose h3 v1 runs this dev server')
    }
    expect.hasAssertions()
    const h3: H3v1 = await import(
      pathToFileURL(createRequire(nitropackPackage()!).resolve('h3')).href
    )
    const app = h3.createApp()
    app.use(
      '/api/users',
      h3.eventHandler(() => 'from nitro v2'),
    )
    await expectForwarding({ app })
  })

  it('sets the headers srvx passes as a flat array one by one', async () => {
    const forward = forwardServerRoutes({
      handler: async () => (_req, res) => {
        res.writeHead(200, [
          'content-type',
          'image/webp',
          'cache-control',
          'max-age=60',
          'set-cookie',
          'a=1',
          'set-cookie',
          'b=2',
        ])
        res.end('webp')
      },
      matches: () => true,
    })
    const app = await serve((req, res, next) => {
      // Like Storybook: a header set before, and the `writeHead` of `compression`, which takes no flat array
      res.setHeader('cache-control', 'no-store')
      const writeHead = res.writeHead.bind(res)
      res.writeHead = ((status: number, headers?: unknown) => {
        if (Array.isArray(headers)) {
          throw new TypeError('Flat headers')
        }
        return writeHead(status)
      }) as typeof res.writeHead
      return forward(req, res, next)
    })

    try {
      const response = await fetch(`${app.origin}/_ipx/a.jpg`)

      expect(response.headers.get('content-type')).toBe('image/webp')
      expect(response.headers.get('cache-control')).toBe('max-age=60')
      expect(response.headers.getSetCookie()).toStrictEqual(['a=1', 'b=2'])
    } finally {
      await app.close()
    }
  })

  it.each([
    '/api/../__nuxt_dev__/x',
    '/api/./users',
    '/api/%2e%2e/secret',
    '/api/a%2Fb',
    '/api/a%5cb',
    '/api\\..\\secret',
  ])('passes on the path %s, which could reach another route', (url) => {
    const next = vi.fn<(error?: unknown) => void>()
    const handler = vi.fn<() => Promise<NodeMiddleware>>()
    forwardServerRoutes({ handler, matches: () => true })(
      { url } as never,
      {} as never,
      next,
    )

    expect(next).toHaveBeenCalledWith()
    expect(handler).not.toHaveBeenCalled()
  })

  it('passes the error of a failed Nuxt build on', async () => {
    const next = vi.fn<(error?: unknown) => void>()
    forwardServerRoutes({
      handler: () => Promise.reject(new Error('build failed')),
      matches: () => true,
    })({ url: '/api/users' } as never, {} as never, next)

    await vi.waitFor(() =>
      expect(next).toHaveBeenCalledWith(new Error('build failed')),
    )
  })
})

describe(serverRoutesPlugin, () => {
  function fakeServer(overrides: Partial<NuxtServer> = {}): NuxtServer {
    return {
      attach: () => async () => {},
      close: async () => {},
      closeIfIdle: async () => {},
      handler: () => ({ handler: (_req, res) => res.end('from nuxt') }),
      nitro: {
        options: {
          baseURL: '/',
          devHandlers: [],
          handlers: [{ route: '/api/users' }],
          nodeModulesDirs: [],
          publicAssets: [],
        },
        scannedHandlers: [],
      },
      nitroDirs: async () => [],
      ready: Promise.resolve(),
      ...overrides,
    }
  }

  // Configures the plugin on a fake Vite server, as Vite does
  function configure(server: NuxtServer) {
    let middleware: NodeMiddleware | undefined
    const viteServer = {
      close: vi.fn<() => Promise<void>>(async () => {}),
      middlewares: { use: (use: NodeMiddleware) => (middleware = use) },
    }
    // oxlint-disable-next-line typescript/unbound-method -- the hook does not use `this`
    const { configureServer } = serverRoutesPlugin(server)
    ;(configureServer as (server: unknown) => void)(viteServer)
    return { middleware: middleware!, viteServer }
  }

  it('releases Nuxt as each Vite server forwarding to it closes', async () => {
    const release = vi.fn<() => Promise<void>>(async () => {})
    const server = fakeServer({ attach: () => release })
    const first = configure(server)
    const second = configure(server)

    await first.viteServer.close()
    expect(release).toHaveBeenCalledOnce()
    await second.viteServer.close()
    expect(release).toHaveBeenCalledTimes(2)
  })

  it('forwards anyway once the Nuxt build takes too long', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      const { middleware } = configure(
        fakeServer({ ready: new Promise(() => {}) }),
      )
      const res = {
        end: vi.fn<(body?: string) => void>(),
        writeHead: vi.fn<() => void>(),
      }
      middleware({ url: '/api/users' } as never, res as never, vi.fn())

      await vi.advanceTimersByTimeAsync(30_000)
      await vi.waitFor(() => expect(res.end).toHaveBeenCalledWith('from nuxt'))
    } finally {
      vi.useRealTimers()
    }
  })

  it('tries the Nuxt server again after it was missing', async () => {
    const handler = vi
      .fn<NuxtServer['handler']>()
      .mockImplementationOnce(() => {
        throw new Error('no server')
      })
      .mockReturnValue({ handler: (_req, res) => res.end('from nuxt') })
    const { middleware } = configure(fakeServer({ handler }))
    const next = vi.fn<(error?: unknown) => void>()
    const res = {
      end: vi.fn<(body?: string) => void>(),
      writeHead: vi.fn<() => void>(),
    }

    middleware({ url: '/api/users' } as never, res as never, next)
    await vi.waitFor(() =>
      expect(next).toHaveBeenCalledWith(new Error('no server')),
    )
    middleware({ url: '/api/users' } as never, res as never, next)
    await vi.waitFor(() => expect(res.end).toHaveBeenCalledWith('from nuxt'))
  })
})

describe('the Nuxt server of the playground', () => {
  it(
    'answers its server routes, in a build directory of its own, until closed',
    { timeout: 300_000 },
    async () => {
      const { components, imports, nuxt, server, viteConfig } =
        await loadNuxtViteConfig(playgroundDir, true, [], 'dev')
      const closed = vi.fn<() => void>()
      nuxt.hook('close', closed)
      let middleware: NodeMiddleware | undefined
      // oxlint-disable-next-line typescript/unbound-method -- the hook does not use `this`
      const { configureServer } = serverRoutesPlugin(server!)
      ;(configureServer as (server: unknown) => void)({
        close: async () => {},
        middlewares: { use: (use: NodeMiddleware) => (middleware = use) },
      })
      const app = await serve(middleware!)

      try {
        // Away from the `.nuxt` and `.output` of the playground
        const cacheDir = resolve(playgroundDir, 'node_modules/.cache/')
        const { buildDir, output } = server!.nitro.options as unknown as {
          buildDir: string
          output: { dir: string }
        }
        for (const dir of [nuxt.options.buildDir, buildDir, output.dir]) {
          expect(dir.startsWith(cacheDir)).toBe(true)
        }
        expect(nuxt.options.ignore).toContain('.nuxt')
        // Nor the types of the app into its `.nuxt`
        expect((nuxt.options as { typesDir?: string }).typesDir).toBe(
          nuxt.options.buildDir,
        )
        expect(viteConfig.plugins?.length).toBeGreaterThan(0)
        // The settings of the Nuxt Vite server stay out of Storybook's config
        const merged = await mergeViteConfig({}, viteConfig, nuxt)
        for (const config of [viteConfig, merged]) {
          expect(config.server?.ws).not.toBe(false)
          expect(config.server?.watch).not.toBeNull()
          expect(config.cacheDir).not.toBe(
            resolve(nuxt.options.buildDir, 'vite'),
          )
        }
        // Registered as the build goes, which this instance does not abort
        expect(imports.map(({ as, name }) => as ?? name)).toContain(
          'formatPrice',
        )
        expect(components.map(({ pascalName }) => pascalName)).toContain(
          'MyNuxtUsers',
        )
        // While this Nuxt runs, it ignores the story files the mocks are read from
        const { imports: mocked } = await readMockedNames({
          configDir: resolve(playgroundDir, '.storybook'),
          presets: {
            apply: async (name: string) =>
              name === 'stories' ? ['../components/**/*.stories.ts'] : {},
          },
        } as never)
        expect(mocked).toContain('formatPrice')

        const users = await app.get('/api/users')
        expect(users.status).toBe(200)
        expect(JSON.parse(users.body)).toStrictEqual(['nuxt', 'storybook'])
        await expect(
          Promise.all(
            ['/iframe.html', '/index.json', '/api/unknown'].map(app.get),
          ),
        ).resolves.toStrictEqual(Array(3).fill({ body: 'next', status: 418 }))
      } finally {
        await app.close()
        await server!.close()
      }
      expect(closed).toHaveBeenCalledOnce()
    },
  )
})
