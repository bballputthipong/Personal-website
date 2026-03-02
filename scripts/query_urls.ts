import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    const articles = await prisma.article.findMany()
    console.log("Article covers:", articles.map(a => a.coverImageUrl))
    console.log("Article PDFs:", articles.map(a => a.pdfUrl))
}

main().catch(console.error).finally(() => prisma.$disconnect())
