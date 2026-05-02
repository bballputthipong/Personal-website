import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const TAXONOMY = {
    'BUSINESS STRATEGY': ['Management', 'M&A', 'HR & Organization', 'Marketing & Consumer', 'Transformation'],
    'MARKETS': ['Equity Research', 'Valuation', 'Behavioral Finance', 'Market Outlook'],
    'TECH & AI': ['Artificial Intelligence', 'Data Analytics', 'Tech Innovation'],
    'ECONOMICS': ['Macroeconomics', 'Public Finance', 'Inequality & Society'],
    'POLITICS': ['Public Policy', 'Geopolitics', 'Regulation & Law'],
    'SELF IMPROVEMENT': ['Productivity', 'Career Development', 'Learning'],
    'WORLD': ['Asia-Pacific', 'United States', 'Europe', 'Middle East & Africa', 'Americas'],
}

async function main() {
    console.log('🌱 Seeding taxonomy...')

    for (const [categoryName, sections] of Object.entries(TAXONOMY)) {
        const category = await prisma.category.upsert({
            where: { name: categoryName },
            update: {},
            create: { name: categoryName },
        })
        console.log(`  ✅ Category: ${categoryName}`)

        for (const sectionName of sections) {
            await prisma.section.create({
                data: {
                    name: sectionName,
                    categoryId: category.id,
                },
            })
            console.log(`     → Section: ${sectionName}`)
        }
    }

    console.log('\n✨ Taxonomy seeding complete!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
