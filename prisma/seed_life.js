const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

(async () => {
    try {
        let lifeCat = await p.category.findUnique({ where: { name: 'LIFE' } });
        if (!lifeCat) {
            lifeCat = await p.category.create({ data: { name: 'LIFE' } });
            console.log('Created LIFE category');
        }
        const sections = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture'];
        for (const name of sections) {
            const existing = await p.section.findFirst({ where: { name, categoryId: lifeCat.id } });
            if (!existing) {
                await p.section.create({ data: { name, categoryId: lifeCat.id } });
                console.log('Created section:', name);
            }
        }
        console.log('Seed complete.');
    } catch (e) {
        console.error(e);
    } finally {
        await p.$disconnect();
    }
})();
