'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, revalidateTag } from 'next/cache'


export async function createLife(formData: FormData) {
    const postType = formData.get('postType') as string || 'Default'
    const title = formData.get('title') as string
    const executiveSummary = formData.get('executiveSummary') as string
    const content = formData.get('content') as string
    const rating = formData.get('rating') as string

    const coverImageUrl = formData.get('coverImageUrl') as string | null
    const pdfUrl = formData.get('pdfUrl') as string | null

    // Multi-taxonomy data (JSON strings)
    const categoryIds = JSON.parse(formData.get('categoryIds') as string || '[]') as string[]
    const tagNames = JSON.parse(formData.get('tagNames') as string || '[]') as string[]

    if (!title || !content) {
        throw new Error('Missing required fields')
    }

    // Ensure tags exist (upsert)
    const tagRecords = await Promise.all(
        tagNames.map(async (name: string) => {
            return prisma.tag.upsert({
                where: { name: name.trim() },
                update: {},
                create: { name: name.trim() },
            })
        })
    )

    // Generate slug from title
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')

    await prisma.life.create({
        data: {
            postType,
            title,
            executiveSummary: executiveSummary || undefined,
            content,
            rating: rating ? parseInt(rating) : null,
            coverImageUrl,
            pdfUrl,
            categories: {
                create: categoryIds.map((id: string) => ({ categoryId: id }))
            },
            tags: {
                create: tagRecords.map(tag => ({ tagId: tag.id }))
            },
        }
    })

    revalidatePath('/admin/life')
    revalidatePath('/life')
    revalidatePath('/')
    revalidateTag('life')
}

export async function deleteLife(id: string) {
    await prisma.life.delete({
        where: { id }
    })

    revalidatePath('/admin/life')
    revalidatePath('/life')
    revalidatePath('/')
    revalidateTag('life')
}
