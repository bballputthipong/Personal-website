export type ArticleAuthor = { name: string; href: string }

export const defaultArticleAuthor: ArticleAuthor = {
  name: 'Putthipong Sakunyangyuncharoen',
  href: '/about',
}

export const articleAuthorLimit = 12

function authorHref(value: string) {
  if (!value) return ''
  if (/^\/(?![\/\\])[^\s\\]*$/.test(value)) return value
  try {
    const url = new URL(value)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url.href
  } catch {
    return ''
  }
  return ''
}

export function readArticleAuthors(value: unknown): ArticleAuthor[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, articleAuthorLimit).flatMap((row) => {
    if (!row || typeof row.name !== 'string') return []
    const name = row.name.trim()
    if (!name) return []
    const href = typeof row.href === 'string' ? authorHref(row.href.trim()) : ''
    return [{ name, href }]
  })
}

export function parseArticleAuthors(value: FormDataEntryValue | null): ArticleAuthor[] {
  if (typeof value !== 'string') throw new Error('Invalid article authors.')
  const rows: unknown = JSON.parse(value)
  if (!Array.isArray(rows) || rows.length > articleAuthorLimit) throw new Error('Invalid article authors.')
  for (const row of rows) {
    if (!row || typeof row.name !== 'string' || typeof row.href !== 'string' || row.name.length > 120 || row.href.length > 2048) {
      throw new Error('Check the author names and profile links.')
    }
    if (row.href.trim() && (!row.name.trim() || !authorHref(row.href.trim()))) {
      throw new Error('Enter an author name and a valid profile link, such as https://example.com or /about.')
    }
  }
  return readArticleAuthors(rows)
}
