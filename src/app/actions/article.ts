'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'
import { put } from '@vercel/blob'

const prisma = new PrismaClient()

export async function createArticle(formData: FormData) {
    const title = formData.get('title') as string
    const category = formData.get('category') as string
    const executiveSummary = formData.get('executiveSummary') as string
    const content = formData.get('content') as string

    const coverImageUrl = formData.get('coverImageUrl') as string | null
    const pdfUrl = formData.get('pdfUrl') as string | null

    if (!title || !category || !executiveSummary || !content) {
        throw new Error('Missing required fields')
    }

    await prisma.article.create({
        data: {
            title,
            category,
            executiveSummary,
            content,
            coverImageUrl,
            pdfUrl,
        }
    })

    revalidatePath('/admin/articles')
    revalidatePath('/insights')
    revalidatePath('/')
}

export async function deleteArticle(id: string) {
    await prisma.article.delete({
        where: { id }
    })

    revalidatePath('/admin/articles')
    revalidatePath('/insights')
    revalidatePath('/')
}
