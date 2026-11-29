export const homeDefaults = {
  heroTitle: 'Exploring what’s next. Building what matters.',
  heroIntro: 'I’m Putthipong Sakunyangyuncharoen. I work across strategy, product and technology, and write about the ideas and experiences that shape my work.',
  heroImage: '/editorial/home-portrait.webp',
  heroAlt: 'Putthipong Sakunyangyuncharoen',
  heroFocalX: '53',
  heroFocalY: '33',
  heroDesktopCrop: '',
  heroMobileCrop: '',
  heroButton: 'Explore my work',
  heroLink: '/portfolio',
  insightsTitle: 'Ideas worth exploring',
  projectsTitle: 'From ideas to impact',
  aboutTitle: 'My professional journey',
  aboutIntro: 'My work brings together consulting, research and an interest in building products. I’m drawn to questions where better evidence can change what a team does next.',
  insightsPageTitle: 'Insights',
  insightsPageIntro: 'Research notes and perspectives on economies, financial markets and technology.',
  insightsBusinessIntro: 'How organisations make strategic choices, respond to competition and put change into practice.',
  insightsMarketsIntro: 'Notes on valuation, investor behaviour and the signals that help explain market moves.',
  insightsTechIntro: 'How AI, data and digital tools change the way people work, and how to tell when those changes add value.',
  insightsEconomicsIntro: 'What economic data reveals about growth, trade and the distribution of opportunity.',
  insightsPoliticsIntro: 'How policy, regulation and geopolitics shape the choices available to institutions and businesses.',
  insightsSelfImprovementIntro: 'Practical notes on learning, building habits and developing a career over time.',
  insightsWorldIntro: 'Perspectives on how global shifts play out across countries and regions, with an eye on Southeast Asia.',
  portfolioPageTitle: 'Projects & Research',
  portfolioPageIntro: 'Applied economics, quantitative research and strategy work.',
  lifePageTitle: 'Life',
  lifePageIntro: 'Books, movement, design and the places in between.',
  lifeBookshelfImage: '/editorial/life-bookshelf.webp',
  lifePhysicalImage: '/editorial/life-physical.webp',
  lifeCultureImage: '/editorial/life-culture.webp',
  lifeStudioImage: '/editorial/life-studio.webp',
  aboutPageIntro: 'Strategy, research and product development.',
  contactPageTitle: 'Let’s talk.',
  contactPageIntro: 'Get in touch about strategy, product, technology or research.',
  featuredArticle: '',
}

export const heroFocalFields = {
  heroFocalX: 'Horizontal crop focus',
  heroFocalY: 'Vertical crop focus',
} as const

export const homeLifeCards = [
  { name: 'The Bookshelf', detail: 'Books, ideas and reading notes.', imageKey: 'lifeBookshelfImage' },
  { name: 'The Physical', detail: 'Movement and sport.', imageKey: 'lifePhysicalImage' },
  { name: 'The Culture', detail: 'Places and experiences.', imageKey: 'lifeCultureImage' },
  { name: 'The Studio', detail: 'Design and creative work.', imageKey: 'lifeStudioImage' },
] as const

export const insightSectorIntroKeys = {
  'BUSINESS STRATEGY': 'insightsBusinessIntro',
  MARKETS: 'insightsMarketsIntro',
  'TECH & AI': 'insightsTechIntro',
  ECONOMICS: 'insightsEconomicsIntro',
  POLITICS: 'insightsPoliticsIntro',
  'SELF IMPROVEMENT': 'insightsSelfImprovementIntro',
  WORLD: 'insightsWorldIntro',
} as const

export const homeFields = {
  heroTitle: 'Headline',
  heroIntro: 'Introduction',
  heroImage: 'Image URL',
  heroAlt: 'Image description',
  heroButton: 'Button label',
  heroLink: 'Button destination',
  insightsTitle: 'Insights heading',
  projectsTitle: 'Projects heading',
  aboutTitle: 'About heading',
  aboutIntro: 'About introduction',
  insightsPageTitle: 'Insights page title',
  insightsPageIntro: 'Insights page introduction',
  insightsBusinessIntro: 'Business Strategy',
  insightsMarketsIntro: 'Markets',
  insightsTechIntro: 'Tech & AI',
  insightsEconomicsIntro: 'Economics',
  insightsPoliticsIntro: 'Politics',
  insightsSelfImprovementIntro: 'Self Improvement',
  insightsWorldIntro: 'World',
  portfolioPageTitle: 'Projects page title',
  portfolioPageIntro: 'Projects page introduction',
  lifePageTitle: 'Life page title',
  lifePageIntro: 'Life page introduction',
  aboutPageIntro: 'About page introduction',
  contactPageTitle: 'Contact page title',
  contactPageIntro: 'Contact page introduction',
} satisfies Partial<Record<keyof typeof homeDefaults, string>>

export const homeSettingKey = 'editorial_home_v1'

export function readHomeContent(raw?: string) {
  const content = { ...homeDefaults }
  if (!raw) return content

  try {
    const values = JSON.parse(raw) as Partial<typeof homeDefaults> | null
    if (!values || typeof values !== 'object') return content
    for (const key of Object.keys(homeDefaults) as (keyof typeof homeDefaults)[]) {
      if (typeof values[key] === 'string') content[key] = values[key]
    }
  } catch {
    return content
  }

  return content
}
