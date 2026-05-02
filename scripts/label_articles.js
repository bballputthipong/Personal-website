const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

const LABELS = [
    {
        id: 'a1942ca6-002f-4996-a399-60fb1c48b3ad',
        categories: ['BUSINESS STRATEGY', 'ECONOMICS'],
        sections: ['Marketing & Consumer', 'Inequality & Society'],
        tags: ['Logistics', 'PriceWar', 'PlatformEconomy', 'Monopoly', 'ECommerce']
    },
    {
        id: 'c991df1c-3be3-4128-9b12-435512946b9c',
        categories: ['TECH & AI', 'BUSINESS STRATEGY', 'ECONOMICS'],
        sections: ['Artificial Intelligence', 'Transformation', 'Macroeconomics'],
        tags: ['AgenticAI', 'LLMs', 'TheoryOfTheFirm', 'SaaS', 'FutureOfWork']
    },
    {
        id: '2285731e-07fb-4ab5-811e-4c9a16eeded0',
        categories: ['BUSINESS STRATEGY', 'TECH & AI'],
        sections: ['HR & Organization', 'Artificial Intelligence'],
        tags: ['HumanCapital', 'OrganizationalDesign', 'WorkforceAnalytics', 'FutureOfWork', 'AIAdoption']
    },
    {
        id: '8b5bb784-8ea5-4732-8104-88c22f2170b5',
        categories: ['ECONOMICS', 'WORLD'],
        sections: ['Macroeconomics', 'Asia-Pacific'],
        tags: ['ASEAN', 'ChinaPlusOne', 'FDI', 'SupplyChain', 'NTMs']
    },
    {
        id: 'a4b483f2-73ba-4319-82c1-391e393e5cfb',
        categories: ['POLITICS', 'MARKETS', 'WORLD'],
        sections: ['Geopolitics', 'Market Outlook', 'Asia-Pacific'],
        tags: ['GlobalSecurity', 'Gold', 'MacroRisk', 'TradeWar', 'SupplyChainChokepoints']
    }
];

async function main() {
    const cats = await p.category.findMany({ include: { sections: true } });
    const catMap = {};
    const secMap = {};
    cats.forEach(c => {
        catMap[c.name] = c.id;
        c.sections.forEach(s => { secMap[s.name] = s.id; });
    });

    for (const art of LABELS) {
        console.log('Processing article:', art.id);

        // Clear existing
        await p.articleCategory.deleteMany({ where: { articleId: art.id } });
        await p.articleSection.deleteMany({ where: { articleId: art.id } });
        await p.articleTag.deleteMany({ where: { articleId: art.id } });

        // Add categories
        for (const catName of art.categories) {
            const cid = catMap[catName];
            if (cid) {
                await p.articleCategory.create({ data: { articleId: art.id, categoryId: cid } });
                console.log('  + Category:', catName);
            } else {
                console.log('  ! Category NOT FOUND:', catName);
            }
        }

        // Add sections
        for (const secName of art.sections) {
            const sid = secMap[secName];
            if (sid) {
                await p.articleSection.create({ data: { articleId: art.id, sectionId: sid } });
                console.log('  + Section:', secName);
            } else {
                console.log('  ! Section NOT FOUND:', secName);
            }
        }

        // Add tags (upsert)
        for (const tagName of art.tags) {
            let tag = await p.tag.findUnique({ where: { name: tagName } });
            if (!tag) {
                tag = await p.tag.create({ data: { name: tagName } });
            }
            await p.articleTag.create({ data: { articleId: art.id, tagId: tag.id } });
            console.log('  + Tag:', tagName);
        }

        // Update article.category field
        await p.article.update({ where: { id: art.id }, data: { category: art.categories[0] } });
        console.log('  -> Primary:', art.categories[0]);
    }

    console.log('\nDone!');
    await p.$disconnect();
}

main().catch(console.error);
