import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Reverting Unsplash URLs...')

    // Fix Article URLs (coverImageUrl)
    const articles = await prisma.article.findMany({
        where: {
            coverImageUrl: { contains: 'images.unsplash.com' }
        }
    })

    for (const a of articles) {
        if (a.coverImageUrl && a.coverImageUrl.startsWith('/api/blob?url=')) {
            const newUrl = a.coverImageUrl.replace('/api/blob?url=', '')
            await prisma.article.update({
                where: { id: a.id },
                data: { coverImageUrl: newUrl }
            })
            console.log(`Updated Article Image ${a.id}: ${newUrl}`)
        }
    }

    // Fix Life URLs (imageUrl)
    const lifeEntries = await prisma.life.findMany({
        where: {
            imageUrl: { contains: 'images.unsplash.com' }
        }
    })

    for (const l of lifeEntries) {
        if (l.imageUrl && l.imageUrl.startsWith('/api/blob?url=')) {
            const newUrl = l.imageUrl.replace('/api/blob?url=', '')
            await prisma.life.update({
                where: { id: l.id },
                data: { imageUrl: newUrl }
            })
            console.log(`Updated Life Image ${l.id}: ${newUrl}`)
        }
    }

    console.log('Correction complete.')
}

main()
    .catch(e => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
