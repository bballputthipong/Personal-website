const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const life = await prisma.life.findMany();
    console.log("Life count:", life.length);
    console.log("Life entries:", life.map(l => ({ title: l.title, postType: l.postType })));

    const articles = await prisma.article.findMany({
        include: { categories: { include: { category: true } } }
    });
    console.log("Article count:", articles.length);
    console.log("Articles:", articles.map(a => ({
        title: a.title,
        category: a.category,
        categories: a.categories.map(c => c.category.name)
    })));
}
main().catch(console.error).finally(() => prisma.$disconnect());
