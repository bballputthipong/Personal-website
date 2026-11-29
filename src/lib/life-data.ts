import { unstable_cache } from 'next/cache'
import prisma from '@/lib/prisma'
import { coverOf, lifeCategories, toLifePost, type LifeCategory, type LifePost } from './life-journal'

type LifeRecord = Parameters<typeof toLifePost>[0]

export const lifePageSize = 12

export type LifeFeedPost = Pick<LifePost, 'id' | 'category' | 'type' | 'ratio' | 'caption' | 'textBody' | 'coverId' | 'poster' | 'x' | 'y' | 'media'> & { mediaCount: number }

const getLifeIndex = unstable_cache(async (): Promise<LifeFeedPost[]> => {
  const records = await prisma.$queryRaw<LifeRecord[]>`
    SELECT entry.id, entry."journal" - 'detail' AS journal, entry."publishedAt", entry."createdAt",
      entry.title, entry."executiveSummary", entry."imageUrl", entry."coverImageUrl", entry."postType",
      CASE WHEN entry.journal IS NULL THEN LEFT(entry.content, 6000) ELSE '' END AS content,
      NULL AS "pdfUrl", NULL AS "mockKey",
      CASE WHEN entry.journal IS NULL THEN COALESCE((
        SELECT jsonb_agg(jsonb_build_object('category', jsonb_build_object('name', c.name)))
        FROM "LifeCategory" lc JOIN "Category" c ON c.id = lc."categoryId" WHERE lc."lifeId" = entry.id
      ), '[]'::jsonb) ELSE '[]'::jsonb END AS categories
    FROM "Life" entry
    WHERE entry.published
    ORDER BY COALESCE(entry."publishedAt", entry."createdAt") DESC, entry.id ASC
  `
  return records.map((record) => {
    const post = toLifePost(record)
    const { id, category, type, ratio, caption, textBody, poster, x, y, media, coverId } = post
    const cover = type === 'VIDEO' ? media[0] : coverOf(post)
    return { id, category, type, ratio, caption, textBody, poster, x, y, media: cover ? [cover] : [], coverId, mediaCount: media.length }
  })
}, ['public-life-feed-index-v2'], { tags: ['life'], revalidate: 300 })

const getLifePost = (id: string) => unstable_cache(async () => {
  const record = await prisma.life.findUnique({
    where: { id, published: true },
    include: { categories: { include: { category: { select: { name: true } } } } },
  })
  return record ? toLifePost(record) : null
}, ['public-life-post-v2', id], { tags: ['life'], revalidate: 300 })()

export async function getLifePage(category?: LifeCategory, offset = 0) {
  const index = await getLifeIndex()
  const posts = category ? index.filter((post) => post.category === category) : index
  return { posts: posts.slice(offset, offset + lifePageSize), nextOffset: offset + lifePageSize < posts.length ? offset + lifePageSize : null }
}

export async function getLifePostContext(id: string, requested?: string) {
  const [post, index] = await Promise.all([getLifePost(id), getLifeIndex()])
  if (!post) return null
  const category = lifeCategories.find((value) => value === requested && value === post.category)
  const pool = category ? index.filter((entry) => entry.category === category) : index
  const i = pool.findIndex((entry) => entry.id === id)
  return { post, category, previous: i > 0 ? pool[i - 1]?.id : undefined, next: i >= 0 ? pool[i + 1]?.id : undefined }
}
