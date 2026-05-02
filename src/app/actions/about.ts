'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, revalidateTag } from 'next/cache'


// ─── Career Entries ───────────────────────────────────────────────────────────

export async function createCareerEntry(formData: FormData) {
    const type = formData.get('type') as string
    const title = formData.get('title') as string
    const company = (formData.get('company') as string) || ''
    const year = formData.get('year') as string
    const description = (formData.get('description') as string) || ''
    const content = formData.get('content') as string | null
    const sortOrder = parseInt(formData.get('sortOrder') as string || '0')

    if (!type || !title || !year) {
        throw new Error('Missing required fields')
    }

    await prisma.careerEntry.create({
        data: { type, title, company, year, description, content: content || null, sortOrder }
    })

    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidatePath('/')
    revalidateTag('about')
}

export async function updateCareerEntry(id: string, data: { type?: string; title?: string; company?: string; year?: string; description?: string; content?: string | null; sortOrder?: number }) {
    await prisma.careerEntry.update({ where: { id }, data })
    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidatePath('/')
    revalidateTag('about')
}

export async function deleteCareerEntry(id: string) {
    await prisma.careerEntry.delete({ where: { id } })
    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidatePath('/')
    revalidateTag('about')
}

export async function updateCareerEntriesOrder(ids: string[]) {
    // Update all entries to use their new index as sortOrder
    const queries = ids.map((id, index) =>
        prisma.careerEntry.update({
            where: { id },
            data: { sortOrder: index }
        })
    )
    await prisma.$transaction(queries)

    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidatePath('/')
    revalidateTag('about')
}

export async function reorderCareerEntry(id: string, direction: 'up' | 'down') {
    // Deprecated for Timeline UI, kept for fallback
    const entry = await prisma.careerEntry.findUnique({ where: { id } })
    if (!entry) return

    const entries = await prisma.careerEntry.findMany({
        where: { type: entry.type },
        orderBy: { sortOrder: 'asc' }
    })

    const idx = entries.findIndex(e => e.id === id)
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    if (swapIdx < 0 || swapIdx >= entries.length) return

    // Swap sort orders
    await prisma.careerEntry.update({ where: { id: entries[idx].id }, data: { sortOrder: entries[swapIdx].sortOrder } })
    await prisma.careerEntry.update({ where: { id: entries[swapIdx].id }, data: { sortOrder: entries[idx].sortOrder } })

    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidatePath('/')
    revalidateTag('about')
}

// ─── Achievements ─────────────────────────────────────────────────────────────

export async function createAchievement(formData: FormData) {
    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const content = formData.get('content') as string | null
    const year = formData.get('year') as string | null
    const icon = formData.get('icon') as string | null
    const sortOrder = parseInt(formData.get('sortOrder') as string || '0')

    if (!title || !description) {
        throw new Error('Missing required fields')
    }

    await prisma.achievement.create({
        data: { title, description, content: content || null, year, icon, sortOrder }
    })

    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidateTag('about')
}

export async function updateAchievement(id: string, data: { title?: string; description?: string; content?: string | null; year?: string | null; icon?: string | null; sortOrder?: number }) {
    await prisma.achievement.update({ where: { id }, data })
    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidateTag('about')
}

export async function deleteAchievement(id: string) {
    await prisma.achievement.delete({ where: { id } })
    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidateTag('about')
}

// ─── Settings ─────────────────────────────────────────────────────────────────

export async function updateResumeUrl(url: string) {
    await prisma.globalSetting.upsert({
        where: { key: 'resume_url' },
        update: { value: url },
        create: { key: 'resume_url', value: url }
    })
    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidateTag('settings')
}

export async function updateBio(bio: string) {
    await prisma.globalSetting.upsert({
        where: { key: 'about_bio' },
        update: { value: bio },
        create: { key: 'about_bio', value: bio }
    })
    revalidatePath('/admin/about')
    revalidatePath('/about')
    revalidateTag('settings')
}
