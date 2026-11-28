import { lifeCategories, lifeRatios, lifeTypes, type Journal, type LifeMedia } from './life-journal'

export function safeLifeUrl(url: string) {
  if (url.startsWith('/') && !url.startsWith('//') && !url.includes('\\') && !/[\r\n]/.test(url)) return true
  const parsed = URL.canParse(url) ? new URL(url) : null
  return parsed?.protocol === 'https:' && !parsed.username && !parsed.password
}

export function validateJournal(input: unknown, publish: boolean): Journal {
  if (!input || typeof input !== 'object') throw Error('Invalid post.')
  const value = input as Journal
  const { type, category, ratio } = value
  if (!lifeTypes.includes(type) || !lifeCategories.includes(category) || !lifeRatios.includes(ratio)) throw Error('Select a post type, category and display ratio.')

  const string = (value: unknown, max: number, label: string) => {
    if (typeof value !== 'string' || value.length > max) throw Error(`${label} must be at most ${max} characters.`)
    return value.trim()
  }
  const url = (value: unknown) => {
    const result = string(value, 2048, 'Media URL')
    if (result && !safeLifeUrl(result)) throw Error('Invalid media URL.')
    return result
  }
  const max = type === 'IMAGE' ? 10 : type === 'VIDEO' ? 1 : 0
  if (!Array.isArray(value.media) || value.media.length > max) throw Error(type === 'IMAGE' ? 'A post can have up to 10 images.' : 'This post type has an invalid number of files.')
  const dimension = (size: unknown) => typeof size === 'number' && Number.isSafeInteger(size) && size > 0 ? size : undefined
  const media: LifeMedia[] = value.media.map((file) => {
    if (!file || typeof file !== 'object') throw Error('Invalid media item.')
    const result: LifeMedia = { id: string(file.id, 80, 'Media ID'), url: url(file.url), alt: string(file.alt, 300, 'Alt text') }
    if (!result.id || !result.url) throw Error('Invalid media item.')
    const width = dimension(file.width), height = dimension(file.height)
    return { ...result, ...(width ? { width } : {}), ...(height ? { height } : {}) }
  })
  if (new Set(media.map(({ id }) => id)).size !== media.length || new Set(media.map(({ url }) => url)).size !== media.length) throw Error('A gallery cannot contain duplicate media.')
  const textBody = type === 'TEXT' ? string(value.textBody, 10000, 'Text body') : ''
  const poster = type === 'VIDEO' ? url(value.poster) : ''
  if (publish && ((type === 'TEXT' && !textBody) || (type !== 'TEXT' && !media.length) || (type === 'VIDEO' && !poster))) {
    throw Error(type === 'TEXT' ? 'Add text before publishing.' : type === 'VIDEO' ? 'Add a video and a poster before publishing.' : 'Add at least one image before publishing.')
  }
  const axis = (number: number) => Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 50
  return { type, category, ratio, media, textBody, poster, caption: string(value.caption, 1000, 'Caption'), detail: string(value.detail, 10000, 'Details'),
    coverId: media.some(({ id }) => id === value.coverId) ? value.coverId : media[0]?.id || '', x: axis(value.x), y: axis(value.y) }
}
