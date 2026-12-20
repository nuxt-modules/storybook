type Manifest = Record<string, { contentType: string; file: string }>

/**
 * Answers the server routes prerendered into a static Storybook from their files, with the
 * content type their server sent, which a static host cannot know. Other requests go to `baseFetch`.
 */
export function withPrerenderedRoutes(
  baseFetch: typeof fetch,
  manifestUrl: URL,
): typeof fetch {
  let manifest: Promise<Manifest> | undefined
  return async (input, init) => {
    const request =
      typeof input === 'string' || input instanceof URL ? undefined : input
    const method = (init?.method ?? request?.method ?? 'GET').toUpperCase()
    const url = new URL(
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
      location.href,
    )
    if (method !== 'GET' || url.origin !== location.origin) {
      return baseFetch(input, init)
    }
    manifest ??= baseFetch(manifestUrl).then(
      async (response) =>
        response.ok ? ((await response.json()) as Manifest) : {},
      () => ({}),
    )
    const entry = (await manifest.catch(() => ({}) as Manifest))[
      url.pathname + url.search
    ]
    if (!entry) {
      return baseFetch(input, init)
    }
    const response = await baseFetch(new URL(entry.file, manifestUrl), {
      signal: init?.signal ?? request?.signal,
    })
    const headers = new Headers(response.headers)
    headers.set('content-type', entry.contentType)
    return new Response(response.body, {
      headers,
      status: response.status,
      statusText: response.statusText,
    })
  }
}
