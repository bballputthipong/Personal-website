'use server'

import prisma from '@/lib/prisma'
import { parseArticleAuthors } from '@/lib/article-authors'
import { revalidatePath, updateTag } from 'next/cache'
import { requireAdmin } from '@/lib/admin-session'

function pdfCoverLayout(data: FormData) {
    const layout = data.get('pdfCoverLayout')
    return layout === 'portrait' || layout === 'landscape' ? layout : null
}


export async function createArticle(formData: FormData) {
    await requireAdmin()
    const title = formData.get('title') as string
    const category = formData.get('category') as string
    const executiveSummary = formData.get('executiveSummary') as string
    const content = formData.get('content') as string

    const coverImageUrl = (formData.get('coverImageUrl') as string || '') === '' ? null : formData.get('coverImageUrl') as string
    const pdfUrl = (formData.get('pdfUrl') as string || '') === '' ? null : formData.get('pdfUrl') as string
    const pdfTitle = (formData.get('pdfTitle') as string || '') === '' ? null : formData.get('pdfTitle') as string
    const pdfCoverImageUrl = (formData.get('pdfCoverImageUrl') as string || '') === '' ? null : formData.get('pdfCoverImageUrl') as string
    const pdfLinkText = (formData.get('pdfLinkText') as string || '') === '' ? null : formData.get('pdfLinkText') as string
    const pdfLabel = (formData.get('pdfLabel') as string || '') === '' ? null : formData.get('pdfLabel') as string

    // Multi-taxonomy data (JSON strings)
    const categoryIds = JSON.parse(formData.get('categoryIds') as string || '[]') as string[]
    const sectionIds = JSON.parse(formData.get('sectionIds') as string || '[]') as string[]
    const tagNames = JSON.parse(formData.get('tagNames') as string || '[]') as string[]

    if (!title || !executiveSummary || !content) {
        throw new Error('Missing required fields')
    }

    const authors = formData.has('authors') ? parseArticleAuthors(formData.get('authors')) : undefined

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
            authors,
            coverImageUrl,
            pdfUrl,
            pdfTitle,
            pdfCoverImageUrl,
            pdfCoverLayout: pdfCoverLayout(formData),
            pdfLinkText,
            pdfLabel,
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

    updateTag('articles')
    updateTag('taxonomy')
    revalidatePath('/admin/articles')
    revalidatePath('/insights')
    revalidatePath('/')
}

export async function deleteArticle(id: string) {
    await requireAdmin()
    await prisma.article.delete({
        where: { id }
    })

    updateTag('articles')
    updateTag('taxonomy')
    revalidatePath('/admin/articles')
    revalidatePath('/insights')
    revalidatePath('/')
}

export async function updateArticle(id: string, formData: FormData) {
    await requireAdmin()
    const title = formData.get('title') as string
    const category = formData.get('category') as string
    const executiveSummary = formData.get('executiveSummary') as string
    const content = formData.get('content') as string

    const coverImageUrl = (formData.get('coverImageUrl') as string || '') === '' ? null : formData.get('coverImageUrl') as string
    const pdfUrl = (formData.get('pdfUrl') as string || '') === '' ? null : formData.get('pdfUrl') as string
    const pdfTitle = (formData.get('pdfTitle') as string || '') === '' ? null : formData.get('pdfTitle') as string
    const pdfCoverImageUrl = (formData.get('pdfCoverImageUrl') as string || '') === '' ? null : formData.get('pdfCoverImageUrl') as string
    const pdfLinkText = (formData.get('pdfLinkText') as string || '') === '' ? null : formData.get('pdfLinkText') as string
    const pdfLabel = (formData.get('pdfLabel') as string || '') === '' ? null : formData.get('pdfLabel') as string

    const categoryIds = JSON.parse(formData.get('categoryIds') as string || '[]') as string[]
    const sectionIds = JSON.parse(formData.get('sectionIds') as string || '[]') as string[]
    const tagNames = JSON.parse(formData.get('tagNames') as string || '[]') as string[]

    if (!title || !executiveSummary || !content) throw new Error('Missing required fields')
    const authors = formData.has('authors') ? parseArticleAuthors(formData.get('authors')) : undefined

    const tagRecords = await Promise.all(
        tagNames.map(async (name: string) => {
            return prisma.tag.upsert({
                where: { name: name.trim() },
                update: {},
                create: { name: name.trim() },
            })
        })
    )

    await prisma.$transaction([
      prisma.articleCategory.deleteMany({ where: { articleId: id } }),
      prisma.articleSection.deleteMany({ where: { articleId: id } }),
      prisma.articleTag.deleteMany({ where: { articleId: id } }),
      prisma.article.update({
        where: { id },
        data: {
            title,
            category: category || 'Uncategorized',
            executiveSummary,
            content,
            authors,
            coverImageUrl,
            pdfUrl,
            pdfTitle,
            pdfCoverImageUrl,
            ...(formData.has('pdfCoverLayout') && { pdfCoverLayout: pdfCoverLayout(formData) }),
            pdfLinkText,
            pdfLabel,
            categories: {
                create: categoryIds.map((cid: string) => ({ categoryId: cid }))
            },
            sections: {
                create: sectionIds.map((sid: string) => ({ sectionId: sid }))
            },
            tags: {
                create: tagRecords.map(tag => ({ tagId: tag.id }))
            },
        }
      }),
    ])

    updateTag('articles')
    updateTag('taxonomy')
    revalidatePath('/admin/articles')
    revalidatePath(`/insights/${id}`)
    revalidatePath('/insights')
    revalidatePath('/')
}
