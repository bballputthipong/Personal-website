const { PrismaClient } = require('@prisma/client');
require('dotenv').config();
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DIRECT_URL,
    },
  },
});
async function main() {
  try {
    const articles = await prisma.article.findMany({ take: 1 });
    console.log("Success with Direct URL, articles found:", articles.length);
  } catch (e) {
    console.error("Direct URL failed:", e.message);
  } finally {
    await prisma.$disconnect();
  }
}
main();
