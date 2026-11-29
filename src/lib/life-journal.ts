export const lifeCategories = ['The Bookshelf', 'The Culture', 'The Physical', 'The Studio'] as const
export const lifeRatios = ['1:1', '3:4', '4:3', '16:9', '9:16'] as const
export const lifeTypes = ['IMAGE', 'VIDEO', 'TEXT'] as const
export type LifeCategory = typeof lifeCategories[number]
export type LifeRatio = typeof lifeRatios[number]
export type LifeType = typeof lifeTypes[number]
export type LifeMedia = { id: string; url: string; alt: string; width?: number; height?: number }
export type Journal = {
  type: LifeType; category: LifeCategory; ratio: LifeRatio; caption: string; detail: string; textBody: string;
  media: LifeMedia[]; coverId: string; poster: string; x: number; y: number
}
export type LifePost = Journal & { id: string; date: string; mock: boolean; legacyContent?: string; pdfUrl?: string }

export const emptyJournal: Journal = {
  type: 'IMAGE', category: 'The Culture', ratio: '4:3', caption: '', detail: '', textBody: '',
  media: [], coverId: '', poster: '', x: 50, y: 50,
}

export function coverOf(post: Pick<Journal, 'media' | 'coverId'>) {
  return post.media.find(({ id }) => id === post.coverId) ?? post.media[0]
}

export function toLifePost(record: {
  id: string; journal: unknown; mockKey: string | null; publishedAt: Date | string | null; createdAt: Date | string;
  title: string; content: string; executiveSummary: string; imageUrl: string | null; coverImageUrl: string | null; pdfUrl: string | null;
  postType: string; categories: { category: { name: string } }[];
}): LifePost {
  const date = new Date(record.publishedAt || record.createdAt).toISOString()
  if (record.journal) return { ...(record.journal as Journal), id: record.id, date, mock: Boolean(record.mockKey), pdfUrl: record.pdfUrl || undefined }
  const name = record.categories[0]?.category.name
  const category = lifeCategories.find((item) => item === name) || ({ Book: 'The Bookshelf', Run: 'The Physical', Climb: 'The Physical', Travel: 'The Culture' } as Record<string,LifeCategory>)[record.postType] || 'The Culture'
  const image = record.coverImageUrl || record.imageUrl
  return { ...emptyJournal, id: record.id, date, mock: false, category, caption: record.executiveSummary || record.title,
    type: image ? 'IMAGE' : 'TEXT', media: image ? [{ id: 'legacy', url: image, alt: record.title }] : [],
    textBody: record.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    legacyContent: record.content, pdfUrl: record.pdfUrl || undefined }
}
