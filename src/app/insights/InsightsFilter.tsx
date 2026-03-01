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
            <div className="flex flex-wrap gap-3 mb-12">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${selectedCategory === category
                                ? 'bg-[#007bff] text-white border-[#007bff]'
                                : 'bg-[#0a1526] text-slate-300 border-[#1e293b] hover:border-[#007bff] hover:text-white'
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
                        <article className="bg-[#0a1526] h-full flex flex-col p-6 rounded-lg border border-[#1e293b] hover:border-[#007bff] transition-all duration-300 hover:-translate-y-1">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-xs font-semibold text-[#b026ff] uppercase tracking-wider">{article.category}</span>
                                <span className="text-xs text-slate-500">{format(new Date(article.publishedDate), 'MMM d, yyyy')}</span>
                            </div>

                            <h2 className="text-xl font-bold text-white mb-3 group-hover:text-[#007bff] transition-colors line-clamp-2">
                                {article.title}
                            </h2>

                            <p className="text-slate-400 text-sm flex-grow line-clamp-3 mb-4">
                                {article.executiveSummary}
                            </p>

                            <div className="mt-auto pt-4 border-t border-[#1e293b]">
                                <span className="text-[#007bff] text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                                    Read Article &rarr;
                                </span>
                            </div>
                        </article>
                    </Link>
                ))}
            </div>

            {filteredArticles.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-slate-400">No articles found for this category.</p>
                </div>
            )}
        </div>
    )
}
