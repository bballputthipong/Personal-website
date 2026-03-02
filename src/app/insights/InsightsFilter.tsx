'use client'

import { useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'

interface Article {
    id: string
    title: string
    category: string
    executiveSummary: string
    publishedDate: string | Date
}

export default function InsightsFilter({ articles }: { articles: Article[] }) {
    const [selectedCategory, setSelectedCategory] = useState<string>('All')

    // Get unique categories natively, including "All"
    const categories = ['All', ...Array.from(new Set(articles.map(a => a.category)))]

    // Filter logic
    const filteredArticles = selectedCategory === 'All'
        ? articles
        : articles.filter(a => a.category === selectedCategory)

    return (
        <div>
            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2 mb-16 pb-6 border-b border-slate-200">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-1.5 rounded-full text-xs font-sans font-semibold tracking-wider uppercase transition-colors border ${selectedCategory === category
                            ? 'bg-[#E3120B] text-white border-[#E3120B]'
                            : 'bg-transparent text-slate-600 border-slate-200 hover:border-[#E3120B] hover:text-[#E3120B]'
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredArticles.map((article) => (
                    <Link href={`/insights/${article.id}`} key={article.id} className="block group">
                        <article className="h-full flex flex-col bg-white p-6 rounded-lg border border-slate-200 hover:border-[#E3120B] transition-colors group-hover:-translate-y-1 duration-300">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-xs font-sans font-bold text-[#E3120B] uppercase tracking-wider">{article.category}</span>
                                <span className="text-xs font-sans text-slate-500">{format(new Date(article.publishedDate), 'MMM d, yyyy')}</span>
                            </div>

                            <h2 className="text-2xl font-serif font-bold text-[#111111] mb-3 group-hover:text-[#E3120B] transition-colors leading-[1.2]">
                                {article.title}
                            </h2>

                            <p className="text-slate-600 font-sans text-base flex-grow line-clamp-3 mb-5 leading-relaxed">
                                {article.executiveSummary}
                            </p>

                            <div className="mt-auto pt-4 border-t border-slate-200">
                                <span className="text-[#111111] font-sans text-xs font-semibold uppercase tracking-widest flex items-center gap-1 group-hover:text-[#E3120B] transition-colors">
                                    Read Article &rarr;
                                </span>
                            </div>
                        </article>
                    </Link>
                ))}
            </div>

            {filteredArticles.length === 0 && (
                <div className="text-center py-20 border-t border-slate-200">
                    <p className="text-slate-600 font-sans text-lg">No articles found for this category.</p>
                </div>
            )}
        </div>
    )
}
