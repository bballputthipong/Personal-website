'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

import { put } from '@vercel/blob'

const prisma = new PrismaClient()

export async function createLife(formData: FormData) {
    const postType = formData.get('postType') as string
    const title = formData.get('title') as string
    const content = formData.get('content') as string
    const rating = formData.get('rating') as string

    if (!postType || !title || !content) {
        throw new Error('Missing required fields')
    }

    let imageUrl: string | null = null
    const imageFile = formData.get('imageFile') as File | null

    if (imageFile && imageFile.name && imageFile.size > 0) {
        const filename = `img_${Date.now()}_${imageFile.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
        const blob = await put(`life/${filename}`, imageFile, { access: 'private' })
        imageUrl = blob.url
    }

    await prisma.life.create({
        data: {
            postType,
            title,
            content,
            rating: rating ? parseInt(rating) : null,
            imageUrl,
        }
    })

    revalidatePath('/admin/life')
    revalidatePath('/life')
    revalidatePath('/')
}

export async function deleteLife(id: string) {
    await prisma.life.delete({
        where: { id }
    })

    revalidatePath('/admin/life')
    revalidatePath('/life')
    revalidatePath('/')
}
