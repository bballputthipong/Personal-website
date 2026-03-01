'use server'

import { PrismaClient } from '@prisma/client'
import { revalidatePath } from 'next/cache'

import { put } from '@vercel/blob'

const prisma = new PrismaClient()

export async function createPortfolio(formData: FormData) {
    const projectName = formData.get('projectName') as string
    const category = formData.get('category') as string
    const problemStatement = formData.get('problemStatement') as string
    const methodology = formData.get('methodology') as string
    const keyResults = formData.get('keyResults') as string

    if (!projectName || !category || !problemStatement || !methodology || !keyResults) {
        throw new Error('Missing required fields')
    }

    let pdfAttachmentUrl: string | null = null
    const pdfFile = formData.get('pdfFile') as File | null

    if (pdfFile && pdfFile.name && pdfFile.size > 0) {
        const filename = `pdf_${Date.now()}_${pdfFile.name.replace(/[^a-zA-Z0-9.]/g, '_')}`
        const blob = await put(`portfolio/${filename}`, pdfFile, { access: 'private', contentType: 'application/pdf' })
        pdfAttachmentUrl = blob.url
    }

    await prisma.portfolio.create({
        data: {
            projectName,
            category,
            problemStatement,
            methodology,
            keyResults,
            pdfAttachmentUrl,
        }
    })

    revalidatePath('/admin/portfolio')
    revalidatePath('/portfolio')
    revalidatePath('/')
}

export async function deletePortfolio(id: string) {
    await prisma.portfolio.delete({
        where: { id }
    })

    revalidatePath('/admin/portfolio')
    revalidatePath('/portfolio')
    revalidatePath('/')
}
