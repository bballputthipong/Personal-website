'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { format } from 'date-fns'

interface CategoryTaxonomy {
    name: string
    sections: string[]
}

interface Article {
    id: string
    title: string
    category: string
    executiveSummary: string
    publishedDate: string | Date
    coverImageUrl?: string | null
    categoryNames?: string[]
    sectionNames?: string[]
    tagNames?: string[]
}

export default function InsightsFilter({ articles, taxonomy = [], initialCategory = '', initialSection = '' }: { articles: Article[], taxonomy?: CategoryTaxonomy[], initialCategory?: string, initialSection?: string }) {
    const searchParams = useSearchParams()
    const router = useRouter()
    const pathname = usePathname()

    // Derive from URL first, then fall back to server-passed initial value, then 'All'
    const selectedCategory = searchParams.get('category') || initialCategory || 'All'
    const selectedSection = searchParams.get('section') || initialSection || 'All'

    const categories = ['All', ...taxonomy.map(t => t.name)]

    const availableSections = useMemo(() => {
        if (selectedCategory === 'All') return []
        const taxonomyCategory = taxonomy.find(t => t.name.toLowerCase() === selectedCategory.toLowerCase())
        if (taxonomyCategory && taxonomyCategory.sections.length > 0) {
            return ['All', ...taxonomyCategory.sections]
        }
        const articlesInCategory = articles.filter(a => (a.categoryNames?.[0] || a.category) === selectedCategory)
        const sections = Array.from(new Set(articlesInCategory.flatMap(a => a.sectionNames || []))).filter(Boolean)
        return sections.length > 0 ? ['All', ...sections] : []
    }, [selectedCategory, taxonomy, articles])

    const filteredArticles = useMemo(() => {
        let filtered = articles
        if (selectedCategory !== 'All') {
            const norm = selectedCategory.toLowerCase()
            filtered = filtered.filter(a =>
                (a.categoryNames || []).some(c => c.toLowerCase() === norm) ||
                (a.category || '').toLowerCase() === norm
            )
        }
        if (selectedSection !== 'All' && availableSections.length > 0) {
            const norm = selectedSection.toLowerCase()
            filtered = filtered.filter(a =>
                (a.sectionNames || []).some(s => s.toLowerCase() === norm)
            )
        }
        return filtered
    }, [articles, selectedCategory, selectedSection, availableSections])

    const handleCategorySelect = (category: string) => {
        const params = new URLSearchParams()
        if (category !== 'All') params.set('category', category)
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }

    const handleSectionSelect = (section: string) => {
        const params = new URLSearchParams()
        const cat = searchParams.get('category')
        if (cat) params.set('category', cat)
        if (section !== 'All') params.set('section', section)
        router.push(`${pathname}?${params.toString()}`, { scroll: false })
    }

    const todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).toUpperCase()
    const featuredArticles = filteredArticles.slice(0, 2)
    const recentArticles = filteredArticles.slice(2)

    return (
        <div className="min-h-screen bg-white">
            {/* Header Area - Dark Theme */}
            <div className="bg-[#051c2c] pt-16 pb-0 px-6 md:px-12 w-full">
                <div className="max-w-[1280px] mx-auto">
                    {/* Title & Date */}
                    <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8">
                        <div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-2">
                                Articles & Insights
                            </h1>
                            <p className="text-[#8e9fb0] text-sm md:text-base font-medium">
                                In-depth analysis on economics, markets, strategy, and technology
                            </p>
                        </div>
                        <div className="hidden md:block mb-1">
                            <span className="text-[#8e9fb0] text-xs font-semibold tracking-wider font-mono uppercase">{todayDate}</span>
                        </div>
                    </div>

                    <hr className="border-[#132d42] mb-0" />

                    {/* Navbar 1: Categories */}
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar pt-4 text-xs font-bold tracking-wider uppercase text-[#8e9fb0]">
                        {categories.map(category => {
                            const isActive = selectedCategory.toLowerCase() === category.toLowerCase()
                            return (
                                <button
                                    key={category}
                                    onClick={() => handleCategorySelect(category)}
                                    className={`py-3 whitespace-nowrap transition-colors border-b-2 ${isActive
                                        ? 'text-white border-[#007bff]'
                                        : 'border-transparent hover:text-white'
                                        }`}
                                >
                                    {category}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Navbar 2: Sections (Sub-categories) */}
            <div className={`bg-[#031422] px-6 md:px-12 transition-all duration-300 overflow-hidden ${availableSections.length > 0 ? 'h-12 border-t border-[#020d17] opacity-100' : 'h-0 opacity-0'}`}>
                <div className="max-w-[1280px] mx-auto flex items-center h-full">
                    <span className="text-[#5a7287] text-[10px] uppercase font-bold tracking-widest mr-6 flex items-center gap-1">
                        <span className="text-[8px]">▾</span> SECTIONS
                    </span>
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar text-[11px] font-bold tracking-wider uppercase text-[#8e9fb0] h-full">
                        {availableSections.map(section => {
                            const isActive = selectedSection.toLowerCase() === section.toLowerCase()
                            return (
                                <button
                                    key={section}
                                    onClick={() => handleSectionSelect(section)}
                                    className={`h-full flex items-center whitespace-nowrap transition-colors border-b-2 ${isActive
                                        ? 'text-[#007bff] border-[#007bff]'
                                        : 'border-transparent hover:text-white'
                                        }`}
                                >
                                    {section}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Articles Layout */}
            <div className="max-w-[1280px] mx-auto px-6 md:px-12 py-16">

                {/* Featured Articles Grid */}
                {featuredArticles.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-16">
                        {featuredArticles.map((article) => (
                            <Link href={`/insights/${article.id}`} key={article.id} className="block group">
                                <article className="flex flex-col h-full">
                                    {article.coverImageUrl && (
                                        <div className="w-full aspect-[16/9] bg-slate-100 rounded-sm overflow-hidden mb-6 relative">
                                            <img
                                                src={article.coverImageUrl}
                                                alt={article.title}
                                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                                            />
                                        </div>
                                    )}
                                    <div className="flex flex-col flex-grow">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-[10px] md:text-xs font-bold text-[#007bff] uppercase tracking-widest whitespace-nowrap">
                                                {article.categoryNames?.[0] || article.category}
                                            </span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-slate-500 text-xs font-medium">
                                                {format(new Date(article.publishedDate), 'MMM d, yyyy')}
                                            </span>
                                        </div>

                                        <h2 className="text-2xl md:text-3xl font-bold text-[#0f172a] mb-4 group-hover:text-[#007bff] transition-colors leading-[1.3] tracking-tight">
                                            {article.title}
                                        </h2>

                                        <p className="text-slate-600 text-base md:text-lg leading-relaxed line-clamp-3 font-serif">
                                            {article.executiveSummary}
                                        </p>
                                    </div>
                                </article>
                            </Link>
                        ))}
                    </div>
                )}

                {/* Recent Articles List */}
                {recentArticles.length > 0 && (
                    <div className="flex flex-col">
                        {recentArticles.map((article) => (
                            <Link href={`/insights/${article.id}`} key={article.id} className="group block py-10 border-t border-slate-200">
                                <article className="flex flex-col md:flex-row gap-6 lg:gap-10 items-start">

                                    {/* List Item Image */}
                                    {article.coverImageUrl && (
                                        <div className="w-full md:w-[280px] lg:w-[320px] aspect-[16/9] lg:aspect-[4/3] bg-slate-100 rounded-sm overflow-hidden relative flex-shrink-0">
                                            <img
                                                src={article.coverImageUrl}
                                                alt={article.title}
                                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                                            />
                                        </div>
                                    )}

                                    {/* List Item Content */}
                                    <div className="flex flex-col py-1 md:py-2">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="text-[10px] font-bold text-[#007bff] uppercase tracking-widest whitespace-nowrap">
                                                {article.categoryNames?.[0] || article.category}
                                            </span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-slate-500 text-xs font-medium">
                                                {format(new Date(article.publishedDate), 'MMM d, yyyy')}
                                            </span>
                                        </div>

                                        <h3 className="text-xl md:text-2xl font-bold text-[#0f172a] mb-3 group-hover:text-[#007bff] transition-colors leading-[1.3] tracking-tight">
                                            {article.title}
                                        </h3>

                                        <p className="text-slate-600 text-base leading-relaxed line-clamp-2 md:line-clamp-3 font-serif">
                                            {article.executiveSummary}
                                        </p>
                                    </div>
                                </article>
                            </Link>
                        ))}
                    </div>
                )}

                {filteredArticles.length === 0 && (
                    <div className="text-center py-24 border-t border-slate-200">
                        <p className="text-slate-500 text-lg">No articles found matching this selection.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
