import { unstable_cache } from 'next/cache'
import prisma from '@/lib/prisma'
import { homeSettingKey, readHomeContent } from '@/lib/home-content'
import { aboutProfileDefaults, aboutProfileKeys } from '@/lib/about-profile'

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

// ─── Career Entries ───────────────────────────────────────────────────────────
export const getCachedCareerEntries = unstable_cache(
    async () => {
        return prisma.careerEntry.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] })
    },
    ['about-career-ordered'],
    { revalidate: 300, tags: ['about'] }
)

// ─── Achievements ─────────────────────────────────────────────────────────────
export const getCachedAchievements = unstable_cache(
    async () => {
        return prisma.achievement.findMany({ orderBy: [{ sortOrder: 'asc' }, { year: { sort: 'desc', nulls: 'last' } }, { id: 'asc' }] })
    },
    ['about-achievements-ordered'],
    { revalidate: 300, tags: ['about'] }
)

export const getCachedAboutProfile = unstable_cache(
    async () => {
        const rows = await prisma.globalSetting.findMany({ where: { key: { in: Object.values(aboutProfileKeys) } } })
        const settings = new Map(rows.map(({ key, value }) => [key, value]))
        return {
            bio: settings.get(aboutProfileKeys.bio) ?? aboutProfileDefaults.bio,
            portrait: settings.get(aboutProfileKeys.portrait) || aboutProfileDefaults.portrait,
            resume: settings.get(aboutProfileKeys.resume) || aboutProfileDefaults.resume,
        }
    },
    ['about-profile'],
    { revalidate: 300, tags: ['settings'] }
)

// ─── Portfolio Projects ─────────────────────────────────────────────────────────
export const getCachedPortfolioProjects = unstable_cache(
    async () => {
        return prisma.portfolio.findMany({
            where: { published: true },
            orderBy: { createdAt: 'desc' },
        })
    },
    ['portfolio-projects-public-v2'],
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
    [`article-detail-v2-${id}`],
    { revalidate: 60, tags: ['articles', `article-${id}`] }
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

const articleIndexFields = {
    id: true, title: true, category: true, executiveSummary: true, coverImageUrl: true, publishedDate: true,
    categories: { select: { category: { select: { name: true } } } },
    sections: { select: { section: { select: { name: true } } } },
    tags: { select: { tag: { select: { name: true } } } },
} as const

export const getCachedArticleIndex = unstable_cache(
    async (take?: number) => prisma.article.findMany({ select: articleIndexFields, take, orderBy: [{ publishedDate: 'desc' }, { id: 'asc' }] }),
    ['article-index'],
    { revalidate: 60, tags: ['articles'] }
)

export const getCachedArticlePreview = unstable_cache(
    async (id: string) => prisma.article.findUnique({ where: { id }, select: articleIndexFields }),
    ['article-preview'],
    { revalidate: 60, tags: ['articles'] }
)

export const getCachedHome = unstable_cache(
    async () => {
        const setting = await prisma.globalSetting.findUnique({ where: { key: homeSettingKey }, select: { value: true } })
        return readHomeContent(setting?.value)
    },
    ['editorial-home-v3'],
    { revalidate: 60, tags: ['editorial-home'] }
)
