const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const lifeEntries = await prisma.life.findMany({ select: { id: true, title: true, postType: true, categories: { include: { category: true } } } });
    console.log("Life entries postTypes:", [...new Set(lifeEntries.map(l => l.postType))]);
    console.log("Life entries categories:", [...new Set(lifeEntries.flatMap(l => l.categories.map(c => c.category.name)))]);

    const articles = await prisma.article.findMany({ select: { category: true, categories: { include: { category: true } } } });
    console.log("Article legacy categories:", [...new Set(articles.map(a => a.category))]);
    console.log("Article relational categories:", [...new Set(articles.flatMap(a => a.categories.map(c => c.category.name)))]);
    
    const taxonomy = await prisma.category.findMany();
    console.log("All Categories:", taxonomy.map(t => t.name));
}
main().catch(console.error).finally(() => prisma.$disconnect());
