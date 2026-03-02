import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Starting URL normalization...')

    // Fix Portfolio URLs
    const portfolios = await prisma.portfolio.findMany({
        where: {
            pdfAttachmentUrl: {
                startsWith: 'https://'
            }
        }
    })

    for (const p of portfolios) {
        if (p.pdfAttachmentUrl && !p.pdfAttachmentUrl.startsWith('/api/blob?url=')) {
            const newUrl = `/api/blob?url=${p.pdfAttachmentUrl}`
            await prisma.portfolio.update({
                where: { id: p.id },
                data: { pdfAttachmentUrl: newUrl }
            })
            console.log(`Updated Portfolio ${p.id}: ${newUrl}`)
        }
    }

    // Fix Article URLs (coverImageUrl)
    const articles = await prisma.article.findMany({
        where: {
            coverImageUrl: { startsWith: 'https://' }
        }
    })

    for (const a of articles) {
        if (a.coverImageUrl && !a.coverImageUrl.startsWith('/api/blob?url=')) {
            const newUrl = `/api/blob?url=${a.coverImageUrl}`
            await prisma.article.update({
                where: { id: a.id },
                data: { coverImageUrl: newUrl }
            })
            console.log(`Updated Article Image ${a.id}: ${newUrl}`)
        }
    }

    // Fix Article URLs (pdfUrl)
    const articlePdfs = await prisma.article.findMany({
        where: {
            pdfUrl: { startsWith: 'https://' }
        }
    })

    for (const a of articlePdfs) {
        if (a.pdfUrl && !a.pdfUrl.startsWith('/api/blob?url=')) {
            const newUrl = `/api/blob?url=${a.pdfUrl}`
            await prisma.article.update({
                where: { id: a.id },
                data: { pdfUrl: newUrl }
            })
            console.log(`Updated Article PDF ${a.id}: ${newUrl}`)
        }
    }

    // Fix Life URLs (imageUrl)
    const lifeEntries = await prisma.life.findMany({
        where: {
            imageUrl: { startsWith: 'https://' }
        }
    })

    for (const l of lifeEntries) {
        if (l.imageUrl && !l.imageUrl.startsWith('/api/blob?url=')) {
            const newUrl = `/api/blob?url=${l.imageUrl}`
            await prisma.life.update({
                where: { id: l.id },
                data: { imageUrl: newUrl }
            })
            console.log(`Updated Life Image ${l.id}: ${newUrl}`)
        }
    }

    console.log('Normalization complete.')
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
