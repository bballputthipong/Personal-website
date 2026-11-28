import { unstable_cache } from 'next/cache'
import prisma from '@/lib/prisma'
import { toLifePost, type LifePost } from './life-journal'

export const getJournalPosts = unstable_cache(async (): Promise<LifePost[]> => {
  const records = await prisma.life.findMany({
    where: { published: true },
    include: { categories: { include: { category: { select: { name: true } } } } },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
  })
  return records.map(toLifePost).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
}, ['public-life-journal-v1'], { tags: ['life'], revalidate: 60 })
