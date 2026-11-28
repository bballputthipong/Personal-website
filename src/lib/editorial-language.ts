const thai = /[\u0E00-\u0E7F]/u

export function editorialLanguage(text: string) {
  return thai.test(text) ? 'th' : undefined
}

export function readingMinutes(html: string) {
  const text = html.replace(/<[^>]+>/g, ' ').trim()
  const segments = new Intl.Segmenter(editorialLanguage(text) ?? 'en', { granularity: 'word' }).segment(text)
  let words = 0
  for (const segment of segments) if (segment.isWordLike) words += 1
  return Math.max(1, Math.ceil(words / 225))
}
