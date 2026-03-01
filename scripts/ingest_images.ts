import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()
const DATA_DIR = path.resolve('../')
const PUBLIC_IMG_DIR = path.join(process.cwd(), 'public/images/dataset')

function ensureDir(dirPath: string) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true })
    }
}

async function findImages(dir: string, fileList: string[] = []) {
    const files = fs.readdirSync(dir)
    for (const file of files) {
        if (file === 'portfolio' || file === 'node_modules' || file.startsWith('.')) continue;

        const filePath = path.join(dir, file)
        if (fs.statSync(filePath).isDirectory()) {
            findImages(filePath, fileList)
        } else {
            const ext = path.extname(filePath).toLowerCase()
            if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
                fileList.push(filePath)
            }
        }
    }
    return fileList
}

async function main() {
    console.log('Starting image ingestion...')
    ensureDir(PUBLIC_IMG_DIR)

    const images = await findImages(DATA_DIR)
    console.log(`Found ${images.length} images. Processing...`)

    // We'll map them loosely to Articles/Portfolio based on directory name
    const articles = await prisma.article.findMany()
    const portfolios = await prisma.portfolio.findMany()

    let mappedCount = 0;

    for (const imgPath of images) {
        const fileName = path.basename(imgPath)
        const newPath = path.join(PUBLIC_IMG_DIR, fileName)

        // Copy to public/images/dataset
        fs.copyFileSync(imgPath, newPath)
        const relativeUrl = `/images/dataset/${fileName}`

        // Try to map to an Article or Portfolio if it's the '1.png' or a cover image
        if (fileName === '1.png' || fileName === '1.jpg' || fileName.toLowerCase().includes('cover')) {
            const parentDirName = path.basename(path.dirname(imgPath))

            // Look for matching portfolio
            const pMatch = portfolios.find(p => p.projectName.toLowerCase().includes(parentDirName.toLowerCase().substring(0, 10)))
            if (pMatch) {
                // Portfolio doesn't have a cover image in schema currently, but we could add one if needed.
                // We'll skip for now as the schema uses pdfAttachmentUrl
            }

            // Look for matching article
            const aMatch = articles.find(a => a.title.toLowerCase().includes(parentDirName.toLowerCase().substring(0, 10)))
            if (aMatch && !aMatch.coverImageUrl) {
                await prisma.article.update({
                    where: { id: aMatch.id },
                    data: { coverImageUrl: relativeUrl }
                })
                mappedCount++
                console.log(`Mapped ${fileName} to Article: ${aMatch.title}`)
            }
        }
    }

    console.log(`Copied ${images.length} images to /public/images/dataset.`)
    console.log(`Successfully mapped ${mappedCount} cover images to DB records.`)
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect())
