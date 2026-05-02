'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

interface CarouselItem {
    id: string
    title: string
    category: string
    summary: string
    href: string
    coverImageUrl?: string | null
}

interface HomeCarouselProps {
    title: string
    viewAllHref: string
    items: CarouselItem[]
}

export default function HomeCarousel({ title, viewAllHref, items }: HomeCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [isPaused, setIsPaused] = useState(false)
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    const maxIndex = Math.max(0, items.length - 1)

    const goNext = useCallback(() => {
        setCurrentIndex(prev => prev >= maxIndex ? 0 : prev + 1)
    }, [maxIndex])

    const goPrev = useCallback(() => {
        setCurrentIndex(prev => prev <= 0 ? maxIndex : prev - 1)
    }, [maxIndex])

    // Auto-scroll
    useEffect(() => {
        if (isPaused || items.length <= 1) return
        timerRef.current = setInterval(goNext, 4000)
        return () => {
            if (timerRef.current) clearInterval(timerRef.current)
        }
    }, [isPaused, goNext, items.length])

    if (items.length === 0) return null

    return (
        <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Header */}
            <div className="flex justify-between items-baseline mb-8 border-b border-slate-200 pb-4">
                <h2 className="text-3xl font-sans font-bold text-[#051c2c]">{title}</h2>
                <Link href={viewAllHref} className="text-[#00508F] hover:text-[#051c2c] flex items-center gap-2 text-sm transition-colors">
                    View All <ArrowRight size={16} />
                </Link>
            </div>

            {/* Carousel Container */}
            <div className="relative">
                {/* Navigation Arrows */}
                {items.length > 1 && (
                    <>
                        <button
                            onClick={goPrev}
                            className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-slate-200 shadow-lg hover:shadow-xl flex items-center justify-center text-slate-600 hover:text-[#051c2c] transition-all hover:scale-110"
                            aria-label="Previous"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            onClick={goNext}
                            className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border border-slate-200 shadow-lg hover:shadow-xl flex items-center justify-center text-slate-600 hover:text-[#051c2c] transition-all hover:scale-110"
                            aria-label="Next"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </>
                )}

                {/* Cards Track */}
                <div className="overflow-hidden">
                    <div
                        className="flex transition-transform duration-500 ease-out"
                        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                    >
                        {items.map((item) => (
                            <div key={item.id} className="w-full flex-shrink-0 px-1">
                                <Link href={item.href} className="block group">
                                    <article className="bg-white border border-slate-300 hover:border-[#051c2c] transition-all shadow-sm hover:shadow-lg group-hover:-translate-y-1 duration-300">
                                        {item.coverImageUrl && (
                                            <div className="w-full aspect-[21/9] border-b border-slate-300 overflow-hidden">
                                                <img
                                                    src={item.coverImageUrl}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            </div>
                                        )}
                                        <div className="p-8">
                                            <p className="text-[#00508F] text-xs font-semibold tracking-wider uppercase mb-3">{item.category}</p>
                                            <h3 className="text-2xl font-serif font-bold text-[#051c2c] group-hover:text-[#00508F] transition-colors mb-4 leading-tight">
                                                {item.title}
                                            </h3>
                                            <p className="text-slate-600 text-base line-clamp-3 leading-relaxed">
                                                {item.summary}
                                            </p>
                                            <div className="mt-6 pt-4 border-t border-slate-200">
                                                <span className="text-[#051c2c] text-xs font-semibold uppercase tracking-widest group-hover:text-[#00508F] transition-colors flex items-center gap-2">
                                                    Read More <ArrowRight size={14} />
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Dot Indicators */}
                {items.length > 1 && (
                    <div className="flex justify-center gap-2 mt-6">
                        {items.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentIndex(idx)}
                                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex
                                    ? 'w-8 bg-[#051c2c]'
                                    : 'w-4 bg-slate-300 hover:bg-slate-400'
                                    }`}
                                aria-label={`Go to slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
