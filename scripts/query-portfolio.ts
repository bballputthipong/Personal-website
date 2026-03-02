import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
    const projects = await prisma.portfolio.findMany({
        select: { id: true, projectName: true, pdfAttachmentUrl: true }
    })
    console.log(JSON.stringify(projects, null, 2))
}
main().finally(() => prisma.$disconnect())
