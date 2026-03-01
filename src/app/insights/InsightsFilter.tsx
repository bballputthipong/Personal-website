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
            <div className="flex flex-wrap gap-2 mb-16 pb-6 border-b border-[#C8C0B0]">
                {categories.map(category => (
                    <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-colors border ${selectedCategory === category
                            ? 'bg-[#E3120B] text-white border-[#E3120B]'
                            : 'bg-transparent text-[#555] border-[#C8C0B0] hover:border-[#E3120B] hover:text-[#E3120B]'
                            }`}
                        style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}
                    >
                        {category}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                {filteredArticles.map((article) => (
                    <Link href={`/insights/${article.id}`} key={article.id} className="block group">
                        <article className="h-full flex flex-col group-hover:-translate-y-1 transition-transform duration-300">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-[11px] font-bold text-[#E3120B] uppercase tracking-[1.5px]" style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}>{article.category}</span>
                                <span className="text-xs text-[#888]" style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}>{format(new Date(article.publishedDate), 'MMM d, yyyy')}</span>
                            </div>

                            <h2 className="text-2xl font-bold text-[#1A1A1A] mb-3 group-hover:text-[#E3120B] transition-colors leading-[1.2]" style={{ fontFamily: 'var(--font-playfair), serif' }}>
                                {article.title}
                            </h2>

                            <p className="text-[#555] text-base flex-grow line-clamp-3 mb-5" style={{ fontFamily: 'var(--font-source-serif), serif', lineHeight: 1.6 }}>
                                {article.executiveSummary}
                            </p>

                            <div className="mt-auto pt-4 border-t border-[#C8C0B0]">
                                <span className="text-[#1A1A1A] text-xs font-semibold uppercase tracking-widest flex items-center gap-1 group-hover:text-[#E3120B] transition-colors" style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}>
                                    Read Article &rarr;
                                </span>
                            </div>
                        </article>
                    </Link>
                ))}
            </div>

            {filteredArticles.length === 0 && (
                <div className="text-center py-20 border-t border-[#C8C0B0]">
                    <p className="text-[#888] font-serif italic text-lg">No articles found for this category.</p>
                </div>
            )}
        </div>
    )
}
