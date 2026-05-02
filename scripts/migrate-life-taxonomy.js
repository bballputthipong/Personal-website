const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Starting migration to 2-level taxonomy for Life page...');

    const lifeSections = [
        'The Bookshelf',
        'The Physical',
        'The Studio',
        'The Culture'
    ];

    // 1. Ensure these 4 categories exist globally
    const categoryRecords = [];
    for (const name of lifeSections) {
        let cat = await prisma.category.findUnique({ where: { name } });
        if (!cat) {
            cat = await prisma.category.create({ data: { name } });
            console.log(`Created new Category: ${name}`);
        } else {
            console.log(`Category already exists: ${name}`);
        }
        categoryRecords.push(cat);
    }

    // 2. Fetch all Life entries
    const allLifeEntries = await prisma.life.findMany({
        include: {
            categories: true,
            sections: { include: { section: true } }
        }
    });

    console.log(`Found ${allLifeEntries.length} life entries to migrate.`);

    for (const entry of allLifeEntries) {
        // Find which section it belongs to
        const existingSectionName = entry.sections?.[0]?.section?.name;

        if (existingSectionName) {
            console.log(`Migrating entry "${entry.title}" from Section "${existingSectionName}" to Category "${existingSectionName}"`);

            const targetCategory = categoryRecords.find(c => c.name === existingSectionName);
            if (targetCategory) {
                // Link this Life entry to the new Category
                await prisma.lifeCategory.upsert({
                    where: {
                        lifeId_categoryId: {
                            lifeId: entry.id,
                            categoryId: targetCategory.id
                        }
                    },
                    create: {
                        lifeId: entry.id,
                        categoryId: targetCategory.id
                    },
                    update: {}
                });
            }
        }
    }

    console.log('Migration completed successfully.');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
