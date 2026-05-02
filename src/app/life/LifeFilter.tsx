'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { format } from 'date-fns'
import { ChevronDown } from 'lucide-react'

interface Article {
    id: string
    title: string
    category: string
    executiveSummary: string
    createdAt: string | Date
    coverImageUrl?: string | null
    categoryNames: string[]
    tagNames: string[]
}

interface TaxonomyCategory {
    name: string
}

export default function LifeFilter({ articles, taxonomy, initialCategory: initialCat = '' }: { articles: Article[], taxonomy: TaxonomyCategory[], initialCategory?: string }) {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()

    // Derive from URL first, then fall back to server-passed initial value, then 'All'
    // Use || not ?? so empty string '' also falls back correctly
    const selectedCategory = searchParams.get('category') || initialCat || 'All'

    const handleCategoryChange = (cat: string) => {
        const params = new URLSearchParams(searchParams.toString())
        if (cat !== 'All') {
            params.set('category', cat)
        } else {
            params.delete('category')
        }
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }

    // Filter: Category
    const filteredArticles = useMemo(() => {
        let result = articles

        if (selectedCategory !== 'All') {
            const normalizedCategory = selectedCategory.toLowerCase()
            result = result.filter(a =>
                (a.categoryNames || []).some(c => c.toLowerCase() === normalizedCategory) || 
                (a.category || '').toLowerCase() === normalizedCategory
            )
        }

        return result
    }, [articles, selectedCategory])

    const heroArticle = filteredArticles[0]
    const restArticles = filteredArticles.slice(1)

    // Split rest into lead stories (2-3) and grid
    const leadStories = restArticles.slice(0, 2)
    const gridArticles = restArticles.slice(2)

    return (
        <div>
            {/* ── Masthead ─────────────────────────────────────────── */}
            <header className="bg-[#051c2c] text-white pt-12 pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-end justify-between border-b border-white/20 pb-4 mb-6">
                        <div>
                            <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight leading-none">
                                Life & Interests
                            </h1>
                            <p className="text-sm text-slate-400 mt-2 font-sans tracking-wide">
                                A glimpse into my personal projects, readings, and adventures
                            </p>
                        </div>
                        <p className="hidden md:block text-xs text-slate-500 font-sans uppercase tracking-widest">
                            {format(new Date(), 'EEEE, MMMM d, yyyy')}
                        </p>
                    </div>

                    {/* Category Nav Bar */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-2 -mb-2 scrollbar-hide">
                        <button onClick={() => handleCategoryChange('All')}
                            className={`px-4 py-2 text-xs font-sans font-bold tracking-wider uppercase whitespace-nowrap transition-all border-b-2 ${selectedCategory.toLowerCase() === 'all'
                                ? 'text-white border-white'
                                : 'text-slate-400 border-transparent hover:text-white hover:border-white/50'
                                }`}>
                            All
                        </button>
                        {taxonomy.map(cat => (
                            <button key={cat.name} onClick={() => handleCategoryChange(cat.name)}
                                className={`px-4 py-2 text-xs font-sans font-bold tracking-wider uppercase whitespace-nowrap transition-all border-b-2 ${selectedCategory.toLowerCase() === cat.name.toLowerCase()
                                    ? 'text-white border-[#007bff]'
                                    : 'text-slate-400 border-transparent hover:text-white hover:border-white/50'
                                    }`}>
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>
            </header>



            {/* ── Content ─────────────────────────────────────────── */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                {/* Hero Feature */}
                {heroArticle && (
                    <Link href={`/life/${heroArticle.id}`} className="block group mb-10">
                        <article className="flex flex-col md:flex-row bg-white shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200">
                            {heroArticle.coverImageUrl && (
                                <div className="w-full md:w-[55%] aspect-[16/9] md:aspect-auto overflow-hidden">
                                    <img src={heroArticle.coverImageUrl} alt={heroArticle.title}
                                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700" />
                                </div>
                            )}
                            <div className={`p-8 md:p-12 flex flex-col justify-center ${heroArticle.coverImageUrl ? 'md:w-[45%]' : 'w-full'}`}>
                                <span className="text-[11px] font-sans font-bold text-[#007bff] uppercase tracking-[0.15em] mb-3">
                                    {heroArticle.category}
                                </span>
                                <h2 className="text-3xl md:text-4xl font-serif font-black text-[#111] mb-4 group-hover:text-[#00508F] transition-colors leading-[1.15]">
                                    {heroArticle.title}
                                </h2>
                                <p className="text-[#333] font-serif text-lg leading-relaxed mb-4 italic">
                                    {heroArticle.executiveSummary}
                                </p>
                                <div className="flex items-center gap-3 text-xs text-slate-500 font-sans">
                                    <span>{format(new Date(heroArticle.createdAt), 'MMMM d, yyyy')}</span>
                                    {heroArticle.tagNames.length > 0 && (
                                        <>
                                            <span className="text-slate-300">|</span>
                                            {heroArticle.tagNames.slice(0, 3).map(tag => (
                                                <span key={tag} className="text-[#007bff] font-semibold uppercase tracking-wider">
                                                    {tag}
                                                </span>
                                            ))}
                                        </>
                                    )}
                                </div>
                            </div>
                        </article>
                    </Link>
                )}

                {/* Lead Stories — 2-column */}
                {leadStories.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10 pb-10 border-b border-slate-200">
                        {leadStories.map(article => (
                            <Link href={`/life/${article.id}`} key={article.id} className="block group">
                                <article className="border-t-[3px] border-[#051c2c] pt-5">
                                    {article.coverImageUrl && (
                                        <div className="w-full aspect-[16/9] overflow-hidden mb-4">
                                            <img src={article.coverImageUrl} alt={article.title}
                                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                                        </div>
                                    )}
                                    <span className="text-[10px] font-sans font-bold text-[#007bff] uppercase tracking-[0.15em]">
                                        {article.category}
                                    </span>
                                    <h3 className="text-2xl font-serif font-bold text-[#111] mt-2 mb-2 group-hover:text-[#00508F] transition-colors leading-[1.2]">
                                        {article.title}
                                    </h3>
                                    <p className="text-slate-600 font-sans text-sm leading-relaxed line-clamp-3">
                                        {article.executiveSummary}
                                    </p>
                                    <span className="text-xs text-slate-400 font-sans mt-3 block">
                                        {format(new Date(article.createdAt), 'MMM d, yyyy')}
                                    </span>
                                </article>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Grid — Remaining articles in compact list style */}
                {gridArticles.length > 0 && (
                    <div className="space-y-0 divide-y divide-slate-200">
                        {gridArticles.map(article => (
                            <Link href={`/life/${article.id}`} key={article.id} className="flex gap-6 py-6 group">
                                {article.coverImageUrl && (
                                    <div className="hidden sm:block w-40 h-24 flex-shrink-0 overflow-hidden">
                                        <img src={article.coverImageUrl} alt={article.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    </div>
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-[10px] font-sans font-bold text-[#007bff] uppercase tracking-[0.15em]">
                                            {article.category}
                                        </span>
                                        <span className="text-[10px] text-slate-400">·</span>
                                        <span className="text-[10px] text-slate-400 font-sans">
                                            {format(new Date(article.createdAt), 'MMM d, yyyy')}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-serif font-bold text-[#111] group-hover:text-[#00508F] transition-colors leading-snug mb-1">
                                        {article.title}
                                    </h3>
                                    <p className="text-slate-500 font-sans text-sm line-clamp-2 leading-relaxed">
                                        {article.executiveSummary}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {filteredArticles.length === 0 && (
                    <div className="text-center py-24">
                        <p className="text-slate-500 font-serif text-xl italic">No articles found for this selection.</p>
                        <button onClick={() => { handleCategoryChange('All') }}
                            className="mt-4 text-sm font-sans text-[#007bff] hover:underline">
                            ← View all articles
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
