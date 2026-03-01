import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    // We will update the corresponding database entries for the three PDFs.

    // First, let's list all portfolios and articles to see their names and figure out which is which
    const portfolios = await prisma.portfolio.findMany()
    const articles = await prisma.article.findMany()

    console.log("Portfolios:")
    for (const p of portfolios) {
        console.log(`- ID: ${p.id}, Name: ${p.projectName}`)
        if (p.projectName.includes('Lalamove')) {
            await prisma.portfolio.update({
                where: { id: p.id },
                data: { pdfAttachmentUrl: '/uploads/Lalamove .pdf' }
            })
            console.log("Updated Lalamove Portfolio!")
        }
        if (p.projectName.includes('NTMs')) {
            await prisma.portfolio.update({
                where: { id: p.id },
                data: { pdfAttachmentUrl: '/uploads/NTMs research progress report (1).pdf' }
            })
            console.log("Updated NTMs Portfolio!")
        }
        if (p.projectName.includes('Analysis Of Economic Factors Affecting SET Index')) {
            await prisma.portfolio.update({
                where: { id: p.id },
                data: { pdfAttachmentUrl: '/uploads/Analysis Of Economic Factors Affecting SET Index.pdf' }
            })
            console.log("Updated SET Index Portfolio!")
        }
    }

    console.log("\nArticles:")
    for (const a of articles) {
        console.log(`- ID: ${a.id}, Title: ${a.title}`)
        if (a.title.includes('Lalamove')) {
            await prisma.article.update({
                where: { id: a.id },
                data: { pdfUrl: '/uploads/Lalamove .pdf' }
            })
            console.log("Updated Lalamove Article!")
        }
        if (a.title.includes('NTMs')) {
            await prisma.article.update({
                where: { id: a.id },
                data: { pdfUrl: '/uploads/NTMs research progress report (1).pdf' }
            })
            console.log("Updated NTMs Article!")
        }
        if (a.title.includes('Analysis Of Economic Factors Affecting SET Index')) {
            await prisma.article.update({
                where: { id: a.id },
                data: { pdfUrl: '/uploads/Analysis Of Economic Factors Affecting SET Index.pdf' }
            })
            console.log("Updated SET Index Article!")
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
