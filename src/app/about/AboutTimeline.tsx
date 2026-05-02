'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ArrowRight } from 'lucide-react'

interface TimelineItem {
    id: string
    year: string
    title: string
    company: string
    description: string
    hasContent: boolean
}

function formatDescription(desc: string): string {
    if (!desc) return ''
    if (/<[a-z][\s\S]*>/i.test(desc)) return desc

    let formatted = desc
        .replace(/\((\d+)\)\s*/g, '\n• ')
        .replace(/\s*-\s+/g, '\n• ')
        .replace(/(Tools|Skills|Technologies|Key Deliverables|Responsibilities|Achievements|Projects|Impact|Results|Highlights|Summary):/gi, '\n<strong>$1:</strong>')

    const lines = formatted.split('\n').filter(l => l.trim())
    const htmlParts: string[] = []
    let inList = false

    for (const line of lines) {
        const trimmed = line.trim()
        if (trimmed.startsWith('•')) {
            if (!inList) {
                htmlParts.push('<ul class="list-disc list-inside space-y-2 mt-3 mb-4">')
                inList = true
            }
            htmlParts.push(`<li class="text-slate-600 leading-relaxed text-sm md:text-base">${trimmed.slice(1).trim()}</li>`)
        } else {
            if (inList) {
                htmlParts.push('</ul>')
                inList = false
            }
            if (trimmed.startsWith('<strong>')) {
                htmlParts.push(`<p class="text-slate-900 font-semibold text-sm md:text-base mt-5 mb-2 tracking-tight">${trimmed}</p>`)
            } else {
                htmlParts.push(`<p class="text-slate-600 leading-relaxed text-sm md:text-base mb-3">${trimmed}</p>`)
            }
        }
    }
    if (inList) htmlParts.push('</ul>')

    return htmlParts.join('')
}

export default function AboutTimeline({ items }: { items: TimelineItem[] }) {
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const toggle = (id: string) => {
        setExpandedId(prev => prev === id ? null : id)
    }

    if (items.length === 0) {
        return <p className="text-slate-500 italic">No entries yet.</p>
    }

    return (
        <div className="relative pl-8 sm:pl-10">
            {/* The continuous vertical line */}
            <div className="absolute left-[7px] top-3 bottom-0 w-[2px] bg-slate-100" />

            <div className="space-y-8 md:space-y-12">
                {items.map((item) => {
                    const isOpen = expandedId === item.id

                    return (
                        <div key={item.id} className="relative group">
                            
                            {/* Marker */}
                            <div className="absolute left-[-25px] sm:left-[-33px] top-1.5 h-4 w-4 bg-white border-2 border-[#007bff] flex items-center justify-center z-10">
                                <div className={`h-1.5 w-1.5 transition-colors duration-300 ${isOpen ? 'bg-[#007bff]' : 'bg-[#007bff]'}`} />
                            </div>

                            {/* Header (Clickable) */}
                            <button
                                onClick={() => toggle(item.id)}
                                className="w-full text-left cursor-pointer focus:outline-none block hover:opacity-80 transition-opacity"
                            >
                                <div className="flex flex-col md:flex-row md:items-start gap-1 md:gap-4 w-full relative pr-8">
                                    
                                    {/* Date */}
                                    <span className="text-[#007bff] font-bold text-xs md:text-sm tracking-widest uppercase md:w-[200px] shrink-0 pt-1">
                                        {item.year}
                                    </span>
                                    
                                    {/* Desktop dash separator */}
                                    <div className="hidden md:block text-slate-200 select-none pt-0.5">
                                        —
                                    </div>
                                    
                                    {/* Title & Company */}
                                    <div className="flex-1">
                                        <h4 className="text-lg md:text-xl font-bold text-slate-900 group-hover:text-[#007bff] transition-colors leading-snug">
                                            {item.title}
                                        </h4>
                                        {item.company && (
                                            <p className="text-slate-500 text-sm md:text-base mt-1 font-medium">
                                                {item.company}
                                            </p>
                                        )}
                                    </div>

                                    {/* Chevron */}
                                    <div className="absolute right-0 top-1">
                                        <ChevronDown
                                            size={18}
                                            className={`text-slate-400 transform transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#007bff]' : ''}`}
                                        />
                                    </div>
                                </div>
                            </button>

                            {/* Expandable Content */}
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3, ease: "easeInOut" }}
                                        className="overflow-hidden"
                                    >
                                        <div className="pt-6 pb-2 pr-4">
                                            <div
                                                className="prose prose-sm md:prose-base max-w-none text-slate-600"
                                                dangerouslySetInnerHTML={{ __html: formatDescription(item.description) }}
                                            />

                                            {item.hasContent && (
                                                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-start">
                                                    <Link
                                                        href={`/about/${item.id}`}
                                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#007bff] hover:text-[#0056b3] transition-colors group/link"
                                                    >
                                                        Read Full Experience <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
