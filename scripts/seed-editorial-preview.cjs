const { PrismaClient } = require('@prisma/client')

const url = new URL(process.env.DATABASE_URL || 'file:///missing')
if (url.hostname !== '127.0.0.1' || url.pathname !== '/portfolio_preview') {
  throw new Error('This seed targets the local portfolio_preview database.')
}
const prisma = new PrismaClient()

const insights = [
  {
    id: 'southeast-asia-trade-corridors',
    category: 'Macroeconomics',
    title: 'What Southeast Asia’s new trade corridors could change',
    executiveSummary: 'New transport links can shorten delivery times. Their wider economic impact depends on customs, reliability and the businesses that can use them.',
    coverImageUrl: '/editorial/bangkok-infrastructure.webp',
    publishedDate: new Date('2026-11-18'),
    content: '<p>How should we measure the value of a new trade corridor? A useful starting point is to ask who can use it, how predictable their journeys are and what alternatives were available before it opened.</p><h2>Look beyond distance</h2><p>A shorter route matters less if firms still have to account for unpredictable queues. Delivery reliability, paperwork and access to freight services can shape the investment decision just as much as time on the road.</p><h2>Follow the firm</h2><p>A small exporter may use the same infrastructure as a large manufacturer but face very different costs. Evaluating the corridor means measuring the experience of those businesses separately.</p>',
  },
  {
    id: 'reading-thai-equities',
    category: 'Financial Markets',
    title: 'Reading the Thai equity market beyond the headline index',
    executiveSummary: 'Sector weights, earnings expectations and domestic demand can help explain what an index gain or decline leaves out.',
    coverImageUrl: '/editorial/thai-markets.webp',
    publishedDate: new Date('2026-11-12'),
    content: '<p>A single number can mask very different market realities. The same index move looks different when the gains are spread across sectors than when a few large companies account for them.</p><h2>Start with composition</h2><p>Look at contribution by sector, market breadth and how valuations differ across businesses. Then compare the market story to earnings and signals from households and firms.</p>',
  },
  {
    id: 'ai-that-supports-decisions',
    category: 'Technology & AI',
    title: 'ใช้ AI ช่วยตัดสินใจอย่างไร เมื่อข้อมูลยังไม่สมบูรณ์',
    executiveSummary: 'เริ่มจากคำถามที่ชัดเจน ตรวจสอบที่มาของข้อมูล และกำหนดจุดที่ต้องให้คนทบทวนก่อนนำผลไปใช้',
    publishedDate: new Date('2026-11-03'),
    content: '<p lang="th">ประโยชน์ของ AI ขึ้นอยู่กับคำถามที่เราเลือกตอบและคุณภาพของข้อมูลที่ใช้ในการตัดสินใจ</p><h2 lang="th">เริ่มจากคำถามที่ชัดเจน</h2><p lang="th">ระบุว่าใครเป็นคนใช้ผลลัพธ์ ความผิดพลาดแบบไหนมีต้นทุนสูง และจะตรวจสอบคำตอบจากหลักฐานใด</p>',
  },
]

const projects = [
  { id: 'scenario-model', category: 'Applied economics', projectName: 'Thai household spending under different growth scenarios', problemStatement: 'How might demand shift across income groups under different growth and price assumptions?', methodology: 'Compare illustrative household budgets using a scenario model with adjustable real-income and inflation inputs.', keyResults: 'The demonstration shows which assumptions have the greatest effect on discretionary spending.' },
  { id: 'market-entry', category: 'Strategy', projectName: 'A market-entry framework for regional logistics', problemStatement: 'Which factors determine whether a new city is an attractive entry market?', methodology: 'Build and compare scorecards covering access, demand, competition and operating cost.', keyResults: 'The framework makes trade-offs visible and identifies where additional diligence is required.' },
  { id: 'equity-tracker', category: 'Financial modelling', projectName: 'An earnings sensitivity tracker for Thai equities', problemStatement: 'How do margins and financing costs affect valuation under different assumptions?', methodology: 'Run a simple sensitivity analysis and compare the implied valuation across scenarios.', keyResults: 'The model separates changes driven by operating assumptions from changes in discount rates.' },
]

async function seed() {
  for (const article of insights) {
    const category = await prisma.category.upsert({ where: { name: article.category }, update: {}, create: { name: article.category } })
    await prisma.article.upsert({ where: { id: article.id }, update: {}, create: { ...article, categories: { create: { categoryId: category.id } } } })
  }
  for (const [index, project] of projects.entries()) {
    await prisma.portfolio.upsert({ where: { id: project.id }, update: {}, create: { ...project, createdAt: new Date(Date.UTC(2026, 10, 15 - index)) } })
  }
  for (const name of ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture']) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } })
  }
  const studio = await prisma.category.findUniqueOrThrow({ where: { name: 'The Studio' } })
  await prisma.life.upsert({
    where: { id: 'a-walk-through-bangkok' }, update: {},
    create: {
      id: 'a-walk-through-bangkok', title: 'A walk through Bangkok after the rain', postType: 'The Studio',
      executiveSummary: 'A few notes on looking more closely at familiar streets.', coverImageUrl: '/editorial/bangkok-hero.webp',
      content: '<p>Walking the same streets after heavy rain changes what I notice. Reflections soften the signs and glass towers, while the street becomes quieter for a moment.</p>',
      categories: { create: { categoryId: studio.id } },
    },
  })
  await prisma.careerEntry.upsert({
    where: { id: 'economics-chulalongkorn' }, update: {},
    create: { id: 'economics-chulalongkorn', type: 'education', title: 'Economics', company: 'Chulalongkorn University', year: 'Education', description: 'A foundation in economic analysis, research methods and quantitative modelling.' },
  })
}

seed().catch((error) => { console.error(error); process.exitCode = 1 }).finally(() => prisma.$disconnect())
