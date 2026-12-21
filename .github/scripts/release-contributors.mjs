import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

/** @typedef {{ name: string, login?: string }} Contributor */
/** @typedef {{ commit: { author: { name: string } | null }, author: { login: string, type: string } | null }} CompareCommit */

const CHANGELOG = new URL('../../CHANGELOG.md', import.meta.url)
const CONTRIBUTORS_HEADING = '### ❤️ Contributors'
const CONTRIBUTORS_SECTION =
  /^### ❤️ Contributors\r?$[\s\S]*?(?=^#{1,3} |<\/?details\b|(?![\s\S]))/gm
const BOT_NAME = /\b(?:renovate|dependabot|github-actions)\b/i
const PAGE_SIZE = 100

/**
 * @param {string} changelog
 * @returns {{ from: string, version: string }}
 */
export function parseLatestRange(changelog) {
  const heading = /^## \[.*/m.exec(changelog)?.[0]
  const match = heading?.match(
    /^## \[([^\]]+)\]\(https?:\/\/[^)]+\/compare\/(.+?)\.\.\.[^)]+\)/,
  )
  if (!match) {
    throw new Error(
      'The first release heading in CHANGELOG.md must link to a GitHub compare range',
    )
  }
  return { from: decodeURIComponent(match[2]), version: match[1] }
}

/**
 * @param {CompareCommit[]} commits
 * @returns {Contributor[]}
 */
export function collectContributors(commits) {
  /** @type {Map<string, Contributor>} */
  const contributors = new Map()
  for (const { commit, author } of commits) {
    const name = commit.author?.name.trim()
    const login = author?.login
    if (
      !name ||
      author?.type === 'Bot' ||
      login?.toLowerCase().endsWith('[bot]') ||
      BOT_NAME.test(name) ||
      (login && BOT_NAME.test(login))
    ) {
      continue
    }

    const key = login ? `login:${login.toLowerCase()}` : `name:${name}`
    if (!contributors.has(key)) {
      contributors.set(key, login ? { name, login } : { name })
    }
  }
  return [...contributors.values()]
}

/**
 * @param {Contributor[]} contributors
 * @returns {string}
 */
export function renderContributors(contributors) {
  const bullets = []
  for (const { name, login } of contributors) {
    const label =
      name
        .replace(/<?[^\s<>]+@[^\s<>]+>?/g, '')
        .replace(/\s+/g, ' ')
        .trim() || login
    if (label) {
      bullets.push(
        login
          ? `* ${label} ([@${login}](https://github.com/${login}))`
          : `* ${label}`,
      )
    }
  }
  return bullets.length
    ? `${CONTRIBUTORS_HEADING}\n\n${bullets.join('\n')}`
    : ''
}

/**
 * @param {string} changelog
 * @param {string} section
 * @returns {string}
 */
export function insertIntoChangelog(changelog, section) {
  const [first, second] = changelog.matchAll(/^## /gm)
  if (!first || !section) {
    return changelog
  }

  const end = second?.index ?? changelog.length
  const newline = changelog.includes('\r\n') ? '\r\n' : '\n'
  const entry = appendContributors(
    changelog.slice(first.index, end).replace(CONTRIBUTORS_SECTION, ''),
    section,
    newline,
  )
  const updated = changelog.slice(0, first.index) + entry
  if (second) {
    return updated + newline + newline + changelog.slice(end)
  }
  return changelog.endsWith('\n') ? updated + newline : updated
}

/**
 * @param {string} body
 * @param {string} section
 * @returns {string}
 */
export function insertIntoPullRequestBody(body, section) {
  const delimiters = [...body.matchAll(/^---$/gm)]
  const last = delimiters.at(-1)
  if (!last || !section) {
    return body
  }

  const start =
    delimiters.length > 1 ? delimiters[0].index + delimiters[0][0].length : 0
  const newline = body.includes('\r\n') ? '\r\n' : '\n'
  const notes = body
    .slice(start, last.index)
    .replace(CONTRIBUTORS_SECTION, '')
    .trimEnd()
  const closingDetails = notes.lastIndexOf('</details>')
  const end = closingDetails === -1 ? notes.length : closingDetails
  const updatedNotes = appendContributors(notes.slice(0, end), section, newline)
  const tail = notes.slice(end)
  return (
    body.slice(0, start) +
    updatedNotes +
    (tail ? newline + tail : '') +
    newline +
    newline +
    body.slice(last.index)
  )
}

/**
 * @param {string} content
 * @param {string} section
 * @param {string} newline
 * @returns {string}
 */
function appendContributors(content, section, newline) {
  return (
    content.trimEnd() +
    newline +
    newline +
    section.trim().replace(/\r?\n/g, newline)
  )
}

/**
 * @param {string} path
 * @param {RequestInit} [options]
 * @returns {Promise<Response>}
 */
async function githubRequest(path, options) {
  const headers = new Headers(options?.headers)
  headers.set('Accept', 'application/vnd.github+json')
  if (process.env.GITHUB_TOKEN) {
    headers.set('Authorization', `Bearer ${process.env.GITHUB_TOKEN}`)
  }
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers,
  })
  if (!response.ok) {
    throw new Error(
      `GitHub API ${options?.method ?? 'GET'} ${path} failed (${response.status} ${response.statusText})`,
    )
  }
  return response
}

/**
 * @param {string} repo
 * @param {string} from
 * @param {string} to
 * @returns {Promise<string>}
 */
async function fetchContributors(repo, from, to) {
  const path = `${repo}/compare/${encodeURIComponent(from)}...${encodeURIComponent(to)}`
  /** @type {CompareCommit[]} */
  const commits = []
  for (let page = 1; ; page++) {
    // oxlint-disable-next-line no-await-in-loop -- The previous page determines whether another request is needed.
    const { commits: batch } = await githubRequest(
      `${path}?per_page=${PAGE_SIZE}&page=${page}`,
    ).then((response) => response.json())
    commits.push(...batch)
    if (batch.length < PAGE_SIZE) {
      return renderContributors(collectContributors(commits))
    }
  }
}

/** @returns {Promise<void>} */
async function main() {
  const { values } = parseArgs({
    options: {
      print: { type: 'boolean' },
      from: { type: 'string' },
      to: { type: 'string' },
    },
  })
  const { GITHUB_REPOSITORY, GITHUB_TOKEN, HEAD_SHA, PR_NUMBER } = process.env
  if (!GITHUB_REPOSITORY) {
    throw new Error('GITHUB_REPOSITORY is required')
  }
  const repo = `/repos/${GITHUB_REPOSITORY}`
  if (values.print) {
    if (!values.from || !values.to) {
      throw new Error(
        'Usage: release-contributors.mjs --print --from <ref> --to <ref>',
      )
    }
    const section = await fetchContributors(repo, values.from, values.to)
    if (section) {
      console.log(section)
    }
    return
  }

  if (!HEAD_SHA || !GITHUB_TOKEN) {
    throw new Error('HEAD_SHA and GITHUB_TOKEN are required in CI mode')
  }
  const changelog = await readFile(CHANGELOG, 'utf8')
  const { from } = parseLatestRange(changelog)
  const section = await fetchContributors(repo, from, HEAD_SHA)
  if (!section) {
    return
  }

  const updatedChangelog = insertIntoChangelog(changelog, section)
  if (updatedChangelog !== changelog) {
    await writeFile(CHANGELOG, updatedChangelog)
  }
  if (PR_NUMBER) {
    const path = `${repo}/pulls/${PR_NUMBER}`
    const response = await githubRequest(path)
    const body = (await response.json()).body ?? ''
    const updatedBody = insertIntoPullRequestBody(body, section)
    if (updatedBody !== body) {
      await githubRequest(path, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: updatedBody }),
      })
    }
  }
}

if (
  import.meta.main ??
  (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
) {
  try {
    await main()
  } catch (error) {
    console.error(error)
    process.exitCode = 1
  }
}
