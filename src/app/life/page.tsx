import { Suspense } from 'react';
import LifeFilter from "./LifeFilter";
import { getCachedLifeEntries, getCachedLifeCategories } from '@/lib/dataCache';

export const dynamic = 'force-dynamic';

export default async function LifePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
    const resolvedParams = await searchParams
    const initialCategory = resolvedParams.category || ''

    // Use cached queries for max speed
    const [entries, categories] = await Promise.all([
        getCachedLifeEntries().catch(() => []),
        getCachedLifeCategories().catch(() => []),
    ])

    // Serialize for client — pass full taxonomy
    const serializedEntries = (entries || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        category: a.categories?.[0]?.category?.name || a.postType || 'Uncategorized',
        executiveSummary: a.executiveSummary,
        createdAt: typeof a.createdAt === 'string' ? a.createdAt : (a.createdAt?.toISOString() || null),
        coverImageUrl: a.coverImageUrl || a.imageUrl, // Handle legacy imageUrl
        categoryNames: a.categories?.length > 0 ? a.categories.map((ac: any) => ac.category?.name) : (a.postType ? [a.postType] : []),
        tagNames: a.tags?.map((at: any) => at.tag?.name) || [],
    }))

    const taxonomy = (categories || []).map((c: any) => ({
        name: c.name,
    }))

    return (
        <div className="min-h-screen pb-20 bg-white">
            <Suspense fallback={<div className="min-h-screen bg-white" />}>
                <LifeFilter articles={serializedEntries} taxonomy={taxonomy} initialCategory={initialCategory} />
            </Suspense>
        </div>
    )
}
