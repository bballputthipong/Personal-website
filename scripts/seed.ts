import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'
// @ts-ignore
const pdfParse = require('pdf-parse')

const prisma = new PrismaClient()

// The directory provided by the user containing PDFs and DOCXs
const DATA_DIR = path.resolve('../')

async function parsePDF(filePath: string) {
    try {
        const dataBuffer = fs.readFileSync(filePath)
        const data = await pdfParse(dataBuffer)
        return data.text
    } catch (error) {
        console.error(`Error parsing PDF ${filePath}`, error)
        return ""
    }
}

async function scanDirectory(dir: string, fileList: string[] = []) {
    const files = fs.readdirSync(dir)
    for (const file of files) {
        // Avoid node_modules or output directories
        if (file === 'portfolio' || file === 'node_modules' || file.startsWith('.')) continue;

        const filePath = path.join(dir, file)
        if (fs.statSync(filePath).isDirectory()) {
            scanDirectory(filePath, fileList)
        } else {
            if (filePath.endsWith('.pdf')) {
                fileList.push(filePath)
            }
        }
    }
    return fileList
}

async function main() {
    console.log('Starting data seeding...')
    const pdfFiles = await scanDirectory(DATA_DIR)

    console.log(`Found ${pdfFiles.length} PDF files. Parsing...`)

    // Clear existing DB (optional but good for testing)
    await prisma.article.deleteMany()
    await prisma.portfolio.deleteMany()
    await prisma.life.deleteMany()

    for (const file of pdfFiles) {
        console.log(`Processing: ${file}`)
        const text = await parsePDF(file)
        const fileName = path.basename(file, '.pdf')

        // Categorize roughly based on keywords or set default
        const isPortfolio = text.toLowerCase().includes('methodology') || text.toLowerCase().includes('result') || text.includes('Impact')

        if (isPortfolio) {
            await prisma.portfolio.create({
                data: {
                    projectName: fileName,
                    category: 'Case Study',
                    problemStatement: text.substring(0, 200) + '...', // Mock extracted data
                    methodology: 'Detailed in the attached PDF report.',
                    keyResults: 'Consult PDF for full business impact and results.',
                    pdfAttachmentUrl: `/${fileName}.pdf` // We'll assume the PDF gets hosted locally or on Vercel blob later
                }
            })
            console.log(`Created Portfolio entry for ${fileName}`)
        } else {
            await prisma.article.create({
                data: {
                    title: fileName,
                    category: 'Research Summaries',
                    executiveSummary: text.substring(0, 150) + '...',
                    content: text.substring(0, 1000) + '\n\n...[Full text truncated for seed]...',
                }
            })
            console.log(`Created Article entry for ${fileName}`)
        }
    }

    // Add some mock Life entries since there are no images/files for these
    const lifeEntries = [
        { postType: 'Run', title: 'Marathon Training Week 10', content: 'Hit 20 miles this weekend. Feeling strong but pacing needs work.', rating: 5, imageUrl: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&q=80&w=800' },
        { postType: 'Book', title: 'Thinking, Fast and Slow', content: 'A deep dive into behavioral economics. Essential reading for analysts adjusting for cognitive biases in modeling.', rating: 5, imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800' },
        { postType: 'Travel', title: 'Kyoto Autumn Leaves', content: 'Took a reset week in Japan. The temples in Arashiyama during fall colors are incredible.', rating: null, imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=800' },
        { postType: 'Climb', title: 'Bouldering V5 Project', content: 'Finally sent the crimson route after 3 weeks of projecting. Core strength is paying off.', rating: 4, imageUrl: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&q=80&w=800' },
    ]

    for (const entry of lifeEntries) {
        await prisma.life.create({ data: entry })
    }
    console.log('Created Mock Life Entries')

    console.log('Database Seeding Completed Successfully!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
