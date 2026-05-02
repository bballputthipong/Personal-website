'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, revalidateTag } from 'next/cache'


export async function createArticle(formData: FormData) {
    const title = formData.get('title') as string
    const category = formData.get('category') as string
    const executiveSummary = formData.get('executiveSummary') as string
    const content = formData.get('content') as string

    const coverImageUrl = formData.get('coverImageUrl') as string | null
    const pdfUrl = formData.get('pdfUrl') as string | null

    // Multi-taxonomy data (JSON strings)
    const categoryIds = JSON.parse(formData.get('categoryIds') as string || '[]') as string[]
    const sectionIds = JSON.parse(formData.get('sectionIds') as string || '[]') as string[]
    const tagNames = JSON.parse(formData.get('tagNames') as string || '[]') as string[]

    if (!title || !executiveSummary || !content) {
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

    await prisma.article.create({
        data: {
            title,
            category: category || 'Uncategorized',
            executiveSummary,
            content,
            coverImageUrl,
            pdfUrl,
            categories: {
                create: categoryIds.map((id: string) => ({ categoryId: id }))
            },
            sections: {
                create: sectionIds.map((id: string) => ({ sectionId: id }))
            },
            tags: {
                create: tagRecords.map(tag => ({ tagId: tag.id }))
            },
        }
    })

    revalidatePath('/admin/articles')
    revalidatePath('/insights')
    revalidatePath('/')
    revalidateTag('articles')
}

export async function deleteArticle(id: string) {
    await prisma.article.delete({
        where: { id }
    })

    revalidatePath('/admin/articles')
    revalidatePath('/insights')
    revalidatePath('/')
    revalidateTag('articles')
}
