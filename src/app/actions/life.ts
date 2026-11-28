'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, updateTag } from 'next/cache'
import { requireAdmin } from '@/lib/admin-session'
import { validateJournal } from '@/lib/life-validation'
import type { Journal } from '@/lib/life-journal'

function refresh(id: string) {
  updateTag('life')
  revalidatePath('/life')
  revalidatePath(`/life/${id}`)
  revalidatePath('/admin/life')
}

export async function saveLife(input: Journal, publish: boolean, id?: string) {
  await requireAdmin()
  const journal = validateJournal(input, publish === true)
  const urls = journal.media.map(({ url }) => url).concat(journal.poster || [])
  const prefix = '/api/life-media/'
  const localIds = urls.filter((url) => url.startsWith(prefix)).map((url) => url.slice(prefix.length))
  const assets = localIds.length ? await prisma.lifeAsset.findMany({ where: { id: { in: localIds } } }) : []
  for (const url of urls.filter((entry) => entry.startsWith(prefix))) {
    const id = url.slice(prefix.length)
    const expected = url === journal.poster || journal.type === 'IMAGE' ? 'image/' : 'video/'
    if (!assets.some((asset) => asset.id === id && asset.contentType.startsWith(expected))) throw Error('A media file is missing or has the wrong type.')
  }

  const postId = await prisma.$transaction(async (db) => {
    const existing = id ? await db.life.findUniqueOrThrow({ where: { id } }) : null
    const category = await db.category.upsert({ where: { name: journal.category }, create: { name: journal.category }, update: {} })
    const published = publish === true
    const publishedAt = published ? existing?.publishedAt || (existing?.published ? existing.createdAt : new Date()) : existing?.publishedAt
    const data = { journal, published, publishedAt }
    const result = id
      ? await db.life.update({ where: { id }, data: { ...data, categories: { deleteMany: {}, create: { categoryId: category.id } } } })
      : await db.life.create({ data: { ...data, title: journal.caption.slice(0, 160), content: '', postType: journal.type, categories: { create: { categoryId: category.id } } } })
    return result.id
  })
  refresh(postId)
  return postId
}

export async function deleteLife(id: string) {
  await requireAdmin()
  await prisma.life.delete({ where: { id } })
  refresh(id)
}
