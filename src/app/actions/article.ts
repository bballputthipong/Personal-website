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

    // Handle File uploads
    const imageFile = formData.get('imageFile') as File | null
    const pdfFile = formData.get('pdfFile') as File | null

    let coverImageUrl: string | null = null
    let pdfUrl: string | null = null

    if (imageFile && imageFile.name && imageFile.size > 0) {
        const filename = `img_${Date.now()}_${imageFile.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
        const blob = await put(`articles/${filename}`, imageFile, { access: 'private', contentType: imageFile.type || 'image/jpeg' })
        coverImageUrl = blob.url
    }

    if (pdfFile && pdfFile.name && pdfFile.size > 0) {
        const filename = `pdf_${Date.now()}_${pdfFile.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
        const blob = await put(`articles/${filename}`, pdfFile, { access: 'private', contentType: 'application/pdf' })
        pdfUrl = blob.url
    }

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
