import { unstable_cache } from 'next/cache'
import prisma from '@/lib/prisma'

// ─── Articles ─────────────────────────────────────────────────────────────────
export const getCachedArticles = unstable_cache(
    async () => {
        return prisma.article.findMany({
            include: {
                categories: { include: { category: true } },
                sections:   { include: { section: true } },
                tags:       { include: { tag: true } },
            },
            orderBy: { createdAt: 'desc' },
        })
    },
    ['articles-list'],
    { revalidate: 60, tags: ['articles'] }
)

// ─── Taxonomy ─────────────────────────────────────────────────────────────────
export const getCachedTaxonomy = unstable_cache(
    async () => {
        return prisma.category.findMany({
            include: { sections: true },
        })
    },
    ['taxonomy-list'],
    { revalidate: 300, tags: ['taxonomy'] }
)

// ─── Life Entries ─────────────────────────────────────────────────────────────
export const getCachedLifeEntries = unstable_cache(
    async () => {
        return prisma.life.findMany({
            include: {
                categories: { include: { category: true } },
                tags:       { include: { tag: true } },
            },
            orderBy: { createdAt: 'desc' },
        })
    },
    ['life-list'],
    { revalidate: 60, tags: ['life'] }
)

// ─── Life Categories ──────────────────────────────────────────────────────────
const LIFE_CATEGORY_NAMES = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture']

export const getCachedLifeCategories = unstable_cache(
    async () => {
        return prisma.category.findMany({
            where:   { name: { in: LIFE_CATEGORY_NAMES } },
            orderBy: { name: 'asc' },
        })
    },
    ['life-categories'],
    { revalidate: 300, tags: ['taxonomy'] }
)

// ─── Career Entries ───────────────────────────────────────────────────────────
export const getCachedCareerEntries = unstable_cache(
    async () => {
        return prisma.careerEntry.findMany({ orderBy: { sortOrder: 'asc' } })
    },
    ['career-entries'],
    { revalidate: 300, tags: ['about'] }
)

// ─── Achievements ─────────────────────────────────────────────────────────────
export const getCachedAchievements = unstable_cache(
    async () => {
        return prisma.achievement.findMany({ orderBy: { sortOrder: 'asc' } })
    },
    ['achievements'],
    { revalidate: 300, tags: ['about'] }
)

// ─── Resume URL ───────────────────────────────────────────────────────────────
export const getCachedResumeUrl = unstable_cache(
    async () => {
        const setting = await prisma.globalSetting.findUnique({ where: { key: 'resume_url' } })
        return setting?.value || '/Putthipong_Sakunyangyuncharoen_Resume.pdf'
    },
    ['resume-url'],
    { revalidate: 300, tags: ['settings'] }
)

// ─── Bio Text ─────────────────────────────────────────────────────────────────
export const getCachedBio = unstable_cache(
    async () => {
        const setting = await prisma.globalSetting.findUnique({ where: { key: 'about_bio' } })
        return setting?.value || "I am an Economics professional from Chulalongkorn University with full-time experience as an Associate Consultant, specializing in business strategy, financial analysis, and organizational development. My expertise bridges financial modeling, equity research, and data-driven strategy. I am deeply passionate about leveraging data science—including the application of LLMs and textual analysis—to decode complex market narratives and drive actionable insights. Beyond my professional work, I am an avid runner and rock climber, always embracing discipline and the next big challenge."
    },
    ['about-bio'],
    { revalidate: 300, tags: ['settings'] }
)

// ─── Portfolio Projects ─────────────────────────────────────────────────────────
export const getCachedPortfolioProjects = unstable_cache(
    async () => {
        return prisma.portfolio.findMany({
            orderBy: { createdAt: 'desc' },
        })
    },
    ['portfolio-projects'],
    { revalidate: 60, tags: ['portfolio'] }
)

// ─── Individual Items ─────────────────────────────────────────────────────────
export const getCachedArticleById = (id: string) => unstable_cache(
    async () => {
        return prisma.article.findUnique({
            where: { id },
            include: {
                categories: { include: { category: true } },
                sections:   { include: { section: true } },
                tags:       { include: { tag: true } },
            }
        })
    },
    [`article-${id}`],
    { revalidate: 60, tags: ['articles', `article-${id}`] }
)()

export const getCachedLifeById = (id: string) => unstable_cache(
    async () => {
        return prisma.life.findUnique({
            where: { id },
            include: {
                categories: { include: { category: true } },
                tags:       { include: { tag: true } },
            }
        })
    },
    [`life-${id}`],
    { revalidate: 60, tags: ['life', `life-${id}`] }
)()

export const getCachedAboutDetail = (id: string) => unstable_cache(
    async () => {
        let entry: any = await prisma.careerEntry.findUnique({ where: { id } })
        let type: 'career' | 'achievement' = 'career'
        if (!entry) {
            entry = await prisma.achievement.findUnique({ where: { id } })
            type = 'achievement'
        }
        return entry ? { entry, type } : null
    },
    [`about-${id}`],
    { revalidate: 300, tags: ['about', `about-${id}`] }
)()
