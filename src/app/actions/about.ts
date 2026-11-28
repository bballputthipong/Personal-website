'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { aboutProfileKeys, aboutProfileDefaults } from '@/lib/about-profile'
import { requireAdmin } from '@/lib/admin-session'
import { homeSettingKey, readHomeContent } from '@/lib/home-content'
import prisma from '@/lib/prisma'

export type AboutRecordKind = 'work' | 'education' | 'achievement'

type RecordFields = { id?: string; title: string; year: string; description: string; content: string }
type AboutRecordInput = RecordFields & (
  { kind: 'achievement' } |
  { kind: 'work' | 'education'; company: string; journeyImage: string; journeyFocalX: number; journeyFocalY: number }
)

function isMediaUrl(value: string) {
  const parsed = URL.canParse(value) ? new URL(value) : null
  return (/^\/(?![/\\])/.test(value) && !value.includes('\\')) ||
    (parsed?.protocol === 'https:' && !parsed.username && !parsed.password)
}

function refreshAboutRecords({ careerChanged = false, id }: { careerChanged?: boolean; id?: string } = {}) {
  updateTag('about')
  revalidatePath('/admin/about')
  revalidatePath('/about')
  if (id) revalidatePath(`/about/${id}`)
  if (careerChanged) revalidatePath('/')
}

export async function saveAboutRecord(input: AboutRecordInput) {
  await requireAdmin()
  const title = input.title.trim()
  const description = input.description.trim()
  const year = input.year.trim()
  const content = input.content.trim() || null
  if (!title || !description.replace(/<[^>]*>|&nbsp;/gi, '').trim()) {
    return { error: 'Enter a title and a summary.' }
  }

  if (input.kind === 'achievement') {
    const data = { title, description, year: year || null, content }
    if (input.id) await prisma.achievement.update({ where: { id: input.id }, data })
    else await prisma.$transaction(async (tx) => {
      const { _max } = await tx.achievement.aggregate({ _max: { sortOrder: true } })
      await tx.achievement.create({ data: { ...data, sortOrder: (_max.sortOrder ?? -1) + 1 } })
    })
  } else {
    const company = input.company.trim()
    const journeyImage = input.journeyImage.trim() || null
    if (!company || !year) return { error: 'Enter an organization and a valid period.' }
    if (journeyImage && !isMediaUrl(journeyImage)) return { error: 'Use a site path or an HTTPS image URL.' }
    const focal = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 50
    const data = { type: input.kind, title, company, year, description, content, journeyImage,
      journeyFocalX: focal(input.journeyFocalX), journeyFocalY: focal(input.journeyFocalY) }
    if (input.id) await prisma.careerEntry.update({ where: { id: input.id }, data })
    else await prisma.$transaction(async (tx) => {
      const { _max } = await tx.careerEntry.aggregate({ where: { type: input.kind }, _max: { sortOrder: true } })
      await tx.careerEntry.create({ data: { ...data, sortOrder: (_max.sortOrder ?? -1) + 1 } })
    })
  }

  refreshAboutRecords({ careerChanged: input.kind !== 'achievement', id: input.id })
  return { error: null }
}

export async function removeAboutRecord(kind: AboutRecordKind, id: string) {
  await requireAdmin()
  if (kind === 'achievement') await prisma.achievement.delete({ where: { id } })
  else await prisma.careerEntry.delete({ where: { id, type: kind } })
  refreshAboutRecords({ careerChanged: kind !== 'achievement', id })
}

export async function saveAboutOrder(kind: AboutRecordKind, ids: string[]) {
  await requireAdmin()
  const saved = await prisma.$transaction(async (tx) => {
    const existing = kind === 'achievement' ? await tx.achievement.findMany({ select: { id: true } }) :
      await tx.careerEntry.findMany({ where: { type: kind }, select: { id: true } })
    const order = new Set(ids)
    if (ids.length !== order.size || existing.length !== order.size || existing.some(({ id }) => !order.has(id))) {
      return false
    }
    const sorted = [...ids].sort()
    const positions = new Map(ids.map((id, index) => [id, index]))
    for (const id of sorted) {
      const data = { sortOrder: positions.get(id) }
      if (kind === 'achievement') await tx.achievement.update({ where: { id }, data })
      else await tx.careerEntry.update({ where: { id, type: kind }, data })
    }
    return true
  })
  refreshAboutRecords({ careerChanged: kind !== 'achievement' })
  return { error: saved ? null : 'The list changed. Review the latest order and try again.' }
}

export async function saveAboutProfile(input: { intro: string; bio: string; portrait: string; resume: string }) {
  await requireAdmin()
  const intro = input.intro.trim()
  const bio = input.bio.trim()
  const portrait = input.portrait.trim() || aboutProfileDefaults.portrait
  const resume = input.resume.trim() || aboutProfileDefaults.resume
  if (!intro || intro.length > 800) return { error: 'Enter an introduction of up to 800 characters.' }
  if (!isMediaUrl(portrait) || !isMediaUrl(resume)) return { error: 'Use a site path or HTTPS URL for the portrait and résumé.' }

  const settings = { bio, portrait, resume }
  await prisma.$transaction(async (tx) => {
    for (const name of Object.keys(settings) as (keyof typeof settings)[]) {
      const key = aboutProfileKeys[name]
      const value = settings[name]
      await tx.globalSetting.upsert({ where: { key }, update: { value }, create: { key, value } })
    }
    const setting = await tx.globalSetting.findUnique({ where: { key: homeSettingKey } })
    const home = readHomeContent(setting?.value)
    if (home.aboutPageIntro === intro) return
    const value = JSON.stringify({ ...home, aboutPageIntro: intro })
    if (setting) await tx.globalSetting.update({ where: { key: homeSettingKey, updatedAt: setting.updatedAt }, data: { value } })
    else await tx.globalSetting.create({ data: { key: homeSettingKey, value } })
  })

  updateTag('settings')
  updateTag('editorial-home')
  for (const path of ['/about', '/admin/about', '/admin/home']) revalidatePath(path)
  return { error: null }
}
