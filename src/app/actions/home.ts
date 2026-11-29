'use server'

import { Prisma } from '@prisma/client'
import { revalidatePath, updateTag } from 'next/cache'
import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-session'
import { readSavedCrop } from '@/lib/image-crop'
import { heroFocalFields, homeDefaults, homeFields, homeLifeCards, homeSettingKey } from '@/lib/home-content'

type SaveState = { error: string } | { content: typeof homeDefaults; version: string }

function safeLink(value: string) {
  return (/^\/(?![/\\])/.test(value) && !value.includes('\\')) || /^https:\/\/[^\s]+$/i.test(value)
}

export async function saveHome(formData: FormData, version: string): Promise<SaveState> {
  await requireAdmin()
  const content = { ...homeDefaults }
  for (const key of Object.keys(homeFields) as (keyof typeof homeFields)[]) {
    const value = String(formData.get(key) ?? '').trim()
    if (!value || value.length > 800) return { error: `${homeFields[key]} must be 1–800 characters.` }
    content[key] = value
  }
  if (!safeLink(content.heroLink) || !safeLink(content.heroImage)) return { error: 'Use a site path or HTTPS URL for links and images.' }
  for (const key of Object.keys(heroFocalFields) as (keyof typeof heroFocalFields)[]) {
    const value = formData.get(key)
    if (value === null) continue
    if (typeof value !== 'string' || !/^\d{1,3}$/.test(value) || Number(value) > 100) {
      return { error: `${heroFocalFields[key]} must be between 0 and 100.` }
    }
    content[key] = String(Number(value))
  }
  for (const key of ['heroDesktopCrop', 'heroMobileCrop'] as const) {
    const value = String(formData.get(key) ?? '')
    if (!value) continue
    const crop = readSavedCrop(value)
    if (!crop) return { error: 'The image crop is invalid. Reopen the crop editor and try again.' }
    content[key] = JSON.stringify(crop)
  }
  for (const { name, imageKey } of homeLifeCards) {
    const value = String(formData.get(imageKey) ?? '').trim()
    if (value.length > 800 || (value && !safeLink(value))) return { error: `Use a site path or HTTPS URL for ${name}.` }
    content[imageKey] = value || homeDefaults[imageKey]
  }

  content.featuredArticle = String(formData.get('featuredArticle') ?? '')
  if (content.featuredArticle && !await prisma.article.findUnique({ where: { id: content.featuredArticle }, select: { id: true } })) {
    return { error: 'Choose an existing article.' }
  }
  const value = JSON.stringify(content)
  const conflict = { error: 'Site content changed in another editor. Reload this page to see the latest version before saving.' }
  let updatedAt: Date
  try {
    const record = version
      ? await prisma.globalSetting.update({ where: { key: homeSettingKey, updatedAt: new Date(version) }, data: { value } })
      : await prisma.globalSetting.create({ data: { key: homeSettingKey, value } })
    updatedAt = record.updatedAt
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2025', 'P2002'].includes(error.code)) return conflict
    throw error
  }
  updateTag('editorial-home')
  for (const route of ['/', '/insights', '/portfolio', '/life', '/about', '/contact']) revalidatePath(route)
  revalidatePath('/admin/home')
  return { content, version: updatedAt.toISOString() }
}
