'use server'

import prisma from '@/lib/prisma'
import { revalidatePath, revalidateTag } from 'next/cache'

import { put } from '@vercel/blob'


export async function createPortfolio(formData: FormData) {
    const projectName = formData.get('projectName') as string
    const category = formData.get('category') as string
    const problemStatement = formData.get('problemStatement') as string
    const methodology = formData.get('methodology') as string
    const keyResults = formData.get('keyResults') as string

    if (!projectName || !category || !problemStatement || !methodology || !keyResults) {
        throw new Error('Missing required fields')
    }

    const pdfAttachmentUrl = formData.get('pdfAttachmentUrl') as string | null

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
    revalidateTag('portfolio')
}

export async function deletePortfolio(id: string) {
    await prisma.portfolio.delete({
        where: { id }
    })

    revalidatePath('/admin/portfolio')
    revalidatePath('/portfolio')
    revalidatePath('/')
    revalidateTag('portfolio')
}
