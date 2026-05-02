import { Suspense } from "react";
import InsightsFilter from "./InsightsFilter";
import { getCachedArticles, getCachedTaxonomy } from '@/lib/dataCache';

export const dynamic = 'force-dynamic';

export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ category?: string, section?: string }> }) {
    const resolvedParams = await searchParams
    const initialCategory = resolvedParams.category || ''
    const initialSection  = resolvedParams.section  || ''

    // Use cached queries for max speed
    const [rawArticles, rawTaxonomy] = await Promise.all([
        getCachedArticles().catch(() => []),
        getCachedTaxonomy().catch(() => []),
    ])

    const lifeCategoryNames = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture', 'LIFE']
    const articleTaxonomy = (rawTaxonomy || []).filter((c: any) => !lifeCategoryNames.includes(c.name))

    const taxonomy = articleTaxonomy.map((c: any) => ({
        name: c.name,
        sections: (c.sections || []).map((s: any) => s.name),
    }))

    const serializedArticles = (rawArticles || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        executiveSummary: a.executiveSummary,
        publishedDate: typeof a.publishedDate === 'string' ? a.publishedDate : (a.publishedDate?.toISOString() || null),
        coverImageUrl: a.coverImageUrl,
        categoryNames: a.categories?.map((ac: any) => ac.category?.name) || [],
        sectionNames:  a.sections?.map((as: any)  => as.section?.name)  || [],
        tagNames:      a.tags?.map((at: any)       => at.tag?.name)      || [],
    }))

    return (
        <div className="bg-white">
            <Suspense fallback={<div className="min-h-screen bg-[#051c2c]" />}>
                <InsightsFilter
                    articles={serializedArticles}
                    taxonomy={taxonomy}
                    initialCategory={initialCategory}
                    initialSection={initialSection}
                />
            </Suspense>
        </div>
    )
}
