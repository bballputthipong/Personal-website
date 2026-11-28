const { PrismaClient } = require('@prisma/client')

const url = new URL(process.env.DATABASE_URL || 'file:///missing')
if (url.hostname !== '127.0.0.1' || url.pathname !== '/portfolio_editorial') {
  throw new Error('Sample data is restricted to the local portfolio_editorial database.')
}

const prisma = new PrismaClient()
const date = new Date('2026-11-28T04:00:00.000Z')
const articles = [
  {
    id: 'preview-ai-evidence', category: 'TECH & AI', section: 'Artificial Intelligence',
    title: 'What should an AI-generated brief be able to prove?',
    executiveSummary: 'An illustrative research note on tracing AI-generated claims back to evidence and deciding what needs human review.',
    coverImageUrl: '/editorial/preview-ai-evidence.webp',
    content: '<p>Imagine a strategy team using AI to turn ten interviews into a customer brief. A fluent conclusion is easy to produce. The harder question is whether a reviewer can verify what it says.</p><h2>Start with the claim</h2><p>Give each substantive claim a link to the interview excerpt or document that supports it. Distinguish an observation from an inference. Contradictory interviews should remain visible in the brief.</p><h2>Define what a reviewer should check</h2><p>Review a small set of briefs against the source notes. Separate errors in quotation, missing context, and conclusions with insufficient evidence. Each calls for a different change to the drafting process.</p><h2>Measure the cost of verification</h2><p>Track the time spent verifying the brief and the number of claims that must be corrected. The value comes from a faster path to a defensible conclusion, including the time it takes to review it.</p><p><em>Editorial sample based on a hypothetical workflow.</em></p>',
  },
  {
    id: 'preview-market-decisions', category: 'ECONOMICS', section: 'Macroeconomics',
    title: 'Why a good market signal depends on the decision',
    executiveSummary: 'A sample analysis of how the same economic indicator can support different decisions depending on time horizon and cost of error.',
    coverImageUrl: '/editorial/preview-market-decisions.webp',
    content: '<p>A retail team planning inventory and an investment team monitoring risk might watch the same economic release. They will ask different questions of it because they have different decisions to make.</p><h2>Pick the time horizon</h2><p>Separate the information needed to make a commitment next week from the information needed to allocate resources over a year. A noisy short-term signal may still be useful when the decision is reversible.</p><h2>Make the cost of being wrong explicit</h2><p>Ask what happens if the indicator points in the wrong direction. Over-ordering inventory and missing a risk threshold have different costs. Those costs determine how much corroborating evidence is needed.</p><h2>Check what the signal adds</h2><p>Compare decisions using the indicator with a simple baseline. If adding it changes decisions, examine the cases it changes and whether the difference is useful.</p><p><em>Editorial sample. The examples are illustrative.</em></p>',
  },
  {
    id: 'preview-earnings-expectations', category: 'MARKETS', section: 'Equity Research',
    publishedDate: new Date('2026-01-12T04:00:00.000Z'),
    title: 'Why a strong earnings report can send a stock lower',
    executiveSummary: 'A hypothetical earnings release shows how expectations, guidance and margins can matter more than the headline growth rate.',
    coverImageUrl: '/editorial/project-stock-volatility.webp',
    content: '<p>Imagine a retailer reporting higher sales and a lower share price on the same day. Before attributing the move to the earnings release, check what the market expected and what else traded at the same time.</p><h2>Compare the report with expectations</h2><p>Put the reported revenue and operating margin next to the estimates available before publication. Check whether one-time items explain the gap.</p><h2>Read the guidance</h2><p>Separate what happened last quarter from what management said about costs, demand and investment over the coming year. A change in expected margins may have a larger effect on valuation than a small revenue surprise.</p><h2>Check the wider market</h2><p>Compare the reaction with similar companies and the broader index. Keep other explanations open if sector news or macroeconomic data landed at the same time.</p><p><em>Editorial sample based on a hypothetical company.</em></p>',
  },
  {
    id: 'preview-weekly-review', category: 'SELF IMPROVEMENT', section: 'Productivity',
    publishedDate: new Date('2026-01-12T04:00:00.000Z'),
    title: 'A weekly review you can finish in 30 minutes',
    executiveSummary: 'A short routine for deciding what to carry forward, what to schedule and what to drop before the next week begins.',
    coverImageUrl: '/editorial/career-forms.webp',
    content: '<p>A weekly review has a practical purpose. It gives unfinished work a place to go so it does not follow you into every meeting and every evening.</p><h2>Gather loose commitments</h2><p>Take ten minutes to check your calendar, notes and task list. Write down only the commitments that still need a decision.</p><h2>Choose the work that matters next</h2><p>Take ten minutes to choose a few outcomes for the coming week. Give each outcome a first action and put the work that needs uninterrupted time on the calendar.</p><h2>Close the remaining loops</h2><p>Use the last ten minutes to decline, delegate or defer the rest. Revisit the routine after two weeks and keep the parts that helped you follow through.</p><p><em>Editorial sample. The timing is illustrative.</em></p>',
  },
  {
    id: 'preview-regional-supply-chains', category: 'WORLD', section: 'Asia-Pacific',
    publishedDate: new Date('2026-01-12T04:00:00.000Z'),
    title: 'What to watch as supply chains move across Southeast Asia',
    executiveSummary: 'Three questions for reading regional investment announcements, from local suppliers to transport and delivery times.',
    coverImageUrl: '/editorial/bangkok-infrastructure.webp',
    content: '<p>A new factory announcement tells readers where one part of a product might be made. It leaves open where inputs will come from and which businesses in the region will benefit.</p><h2>Follow the suppliers</h2><p>Look at which components can be sourced nearby and which still need to cross a border. That distinction helps explain what a change in production location means for the wider network.</p><h2>Examine the route to market</h2><p>Compare port access, border procedures and delivery times. Ask how those conditions change once a project moves from opening a facility to shipping at scale.</p><h2>Look beyond the announcement</h2><p>Return to the story after production begins. Look for actual shipments, supplier contracts and training commitments as evidence of how the project is taking shape.</p><p><em>Editorial sample illustrating a way to assess investment announcements.</em></p>',
  },
]
const projects = [
  {
    id: 'preview-market-dashboard', projectName: 'A market signals dashboard for weekly planning', category: 'Technology & AI',
    problemStatement: 'A hypothetical research team needs to bring market movements and economic releases into one weekly review.',
    methodology: 'Design a dashboard prototype around three questions: what changed, what drove the move, and what needs follow-up. Use synthetic data to test the interaction pattern and the source notes.',
    keyResults: 'The concept shows a weekly overview, a drill-down by indicator, and flags for missing observations. It illustrates the workflow without reporting live market data or measured outcomes.',
  },
  {
    id: 'preview-service-blueprint', projectName: 'A service blueprint for customer onboarding', category: 'Strategic Consulting',
    problemStatement: 'An illustrative onboarding process has several handoffs between customer support and operations. The case explores where repeat requests might arise.',
    methodology: 'Map customer actions, front-office steps and back-office checks on a single timeline. Compare the current flow with a proposed sequence that consolidates document requests.',
    keyResults: 'The prototype highlights duplicate requests and ambiguous review ownership. It proposes clearer handoff rules and metrics for a future pilot, with no claim of measured improvement.',
  },
]

async function seed() {
  await prisma.$transaction(async (db) => {
    const tag = await db.tag.upsert({ where: { name: 'Editorial sample' }, update: {}, create: { name: 'Editorial sample' } })
    for (const { section, ...article } of articles) {
      const sector = await db.category.findUniqueOrThrow({ where: { name: article.category } })
      const topic = await db.section.findFirstOrThrow({ where: { categoryId: sector.id, name: section } })
      await db.article.upsert({ where: { id: article.id }, update: {}, create: {
        publishedDate: date, ...article,
        categories: { create: { categoryId: sector.id } },
        sections: { create: { sectionId: topic.id } },
        tags: { create: { tagId: tag.id } },
      } })
    }
    for (const project of projects) {
      await db.portfolio.upsert({ where: { id: project.id }, update: {}, create: { ...project, createdAt: date } })
    }
  })
  console.log(`${articles.length} sample articles and ${projects.length} sample projects are available in local CMS.`)
}

seed().catch((error) => { console.error(error); process.exitCode = 1 }).finally(() => prisma.$disconnect())
