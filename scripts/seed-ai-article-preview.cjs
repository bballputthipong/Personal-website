const { PrismaClient } = require('@prisma/client')

const url = new URL(process.env.DATABASE_URL || 'file:///missing')
if (url.hostname !== '127.0.0.1' || url.pathname !== '/portfolio_editorial') {
  throw new Error('This sample belongs in the local portfolio_editorial database.')
}

const prisma = new PrismaClient()
const id = 'preview-ai-banking-workflows'
const content = `
<blockquote class="insight-takeaways">
  <p><strong>Key takeaways</strong></p>
  <ul>
    <li>Choose a workflow with a measurable bottleneck and a clear owner.</li>
    <li>Keep people accountable for decisions and give reviewers the evidence behind each suggestion.</li>
    <li>Count rework and the cost of review when judging whether a pilot should expand.</li>
  </ul>
</blockquote>
<p>Imagine a regional bank whose operations team handles requests to update business-account information. A customer may submit a form, several supporting documents and an email. Staff have to identify what changed, find the relevant policy and decide whether the case is ready to review. In this example, the queue grows during peak periods even when the underlying cases are straightforward.</p>
<p>A focused pilot would help reviewers assemble each case. It would leave the decision and any communication with the customer in the hands of the existing team.</p>

<h2>Choose a workflow with a clear bottleneck</h2>
<p>Start by observing a week of work. Document which cases reviewers can finish quickly, which come back for missing information and which need more senior judgment. A pilot is easier to evaluate when the team can describe the bottleneck in operational terms: repeated document checks, time spent finding a policy, or handoffs that send a case back to the beginning.</p>
<h3>Establish the baseline</h3>
<p>Record the time spent reviewing a case, the share returned for missing information and the reasons for escalation. Separate routine requests from complex ones so changes in the mix of work do not distort the comparison.</p>

<h2>Design for review and exceptions</h2>
<p>The assistant can turn the incoming material into a case brief. Each line should point back to the source document or policy section, and the brief should highlight fields it could not verify. The reviewer can then accept, correct or discard the brief before making a decision.</p>
<h3>Give the reviewer a clear stop point</h3>
<p>Conflicting documents, missing evidence and changes that call for additional checks should follow the team’s existing exception process. The reviewer needs a direct way to see why a case was flagged and what information remains unresolved.</p>

<h2>Measure the outcome before expanding</h2>
<p>Compare pilot cases with similar cases handled through the existing process. Track reviewer time, end-to-end completion time, correction rates and repeat requests. A quicker first review has limited value if another reviewer has to redo the work later.</p>
<h3>Set a decision rule in advance</h3>
<p>Agree on the error and rework thresholds before launch. If quality holds and the total effort falls, expand to the next category of routine requests. If corrections rise, find out whether the issue is missing evidence, an unclear policy or a flawed handoff before increasing volume.</p>

<p><em>This article is an editorial sample. The institution and workflow are hypothetical.</em></p>
`

async function seed() {
  const sector = await prisma.category.findUniqueOrThrow({ where: { name: 'TECH & AI' } })
  const section = await prisma.section.findFirstOrThrow({ where: { categoryId: sector.id, name: 'Artificial Intelligence' } })
  const tag = await prisma.tag.upsert({ where: { name: 'Editorial sample' }, update: {}, create: { name: 'Editorial sample' } })
  await prisma.article.upsert({
    where: { id },
    update: {},
    create: {
      id,
      title: 'Where AI can help a bank’s operations team',
      category: sector.name,
      executiveSummary: 'A hypothetical bank uses AI to prepare cases for review. The pilot tests whether the team can reduce rework while keeping decisions with people.',
      coverImageUrl: '/editorial/banking-workflow.webp',
      publishedDate: new Date('2026-11-28T00:00:00Z'),
      content,
      categories: { create: { categoryId: sector.id } },
      sections: { create: { sectionId: section.id } },
      tags: { create: { tagId: tag.id } },
    },
  })

  // Replace unchanged copy from the earlier preview and preserve CMS customizations.
  const key = 'editorial_home_v1'
  const setting = await prisma.globalSetting.findUnique({ where: { key } })
  {
    const values = setting ? JSON.parse(setting.value) : {}
    const priorDefaults = {
      heroTitle: 'Strategy, product and technology.',
      heroIntro: 'I’m Putthipong Sakunyangyuncharoen. This is where I share my work in strategy and technology, and what I’m learning about building products.',
      aboutTitle: 'From analysis to action.',
      projectsTitle: 'Research & projects',
    }
    for (const [field, value] of Object.entries(priorDefaults)) if (values[field] === value) delete values[field]
    if (!values.featuredArticle) values.featuredArticle = id
    const value = JSON.stringify(values)
    await prisma.globalSetting.upsert({ where: { key }, create: { key, value }, update: { value } })
    await prisma.article.updateMany({
      where: { id, coverImageUrl: '/editorial/enterprise-ontology.webp' },
      data: { coverImageUrl: '/editorial/banking-workflow.webp' },
    })
  }
  console.log('Sample ready: /insights/' + id)
}
seed().catch((error) => { console.error(error); process.exitCode = 1 }).finally(() => prisma.$disconnect())
