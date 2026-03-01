import { PrismaClient } from '@prisma/client'
import { Book, Dumbbell, Mountain, Plane } from 'lucide-react'

const prisma = new PrismaClient()

export const dynamic = 'force-dynamic'

const iconMap: Record<string, any> = {
    'Book': Book,
    'Run': Dumbbell,
    'Climb': Mountain,
    'Travel': Plane,
    'Default': Mountain
}

const colorMap: Record<string, string> = {
    'Book': 'text-[#007bff]',
    'Run': 'text-[#b026ff]',
    'Climb': 'text-amber-500',
    'Travel': 'text-emerald-500',
    'Default': 'text-slate-400'
}

export default async function LifePage() {
    const entries = await prisma.life.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-12">
                <h1 className="text-4xl font-serif font-bold text-white mb-4">Personal Pursuits</h1>
                <p className="text-xl text-slate-300 font-light max-w-3xl">
                    Tracking the balancing act: climbing routes, marathon miles, travel reflections, and reading lists.
                </p>
            </div>

            {/* Masonry-style Grid using CSS Columns */}
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
                {entries.map((entry: any) => {
                    const Icon = iconMap[entry.postType] || iconMap['Default']
                    const colorClass = colorMap[entry.postType] || colorMap['Default']

                    return (
                        <div key={entry.id} className="break-inside-avoid bg-[#0a1526] border border-[#1e293b] rounded-xl overflow-hidden hover:border-[#475569] transition-all group shadow-md hover:shadow-xl">
                            {entry.imageUrl && (
                                <div className="relative w-full h-48 sm:h-64 overflow-hidden bg-gradient-to-br from-[#040b16] to-[#1e293b]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={entry.imageUrl.includes('blob.vercel-storage.com')
                                            ? `/api/blob?url=${encodeURIComponent(entry.imageUrl)}`
                                            : entry.imageUrl
                                        }
                                        alt={entry.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a1526] to-transparent opacity-80" />
                                </div>
                            )}

                            <div className="p-6">
                                <div className="flex items-center gap-3 mb-4 border-b border-[#1e293b] pb-3">
                                    <div className={`p-2 bg-[#10203a] rounded-lg ${colorClass}`}>
                                        <Icon size={20} />
                                    </div>
                                    <span className={`text-xs font-bold uppercase tracking-widest ${colorClass}`}>
                                        {entry.postType}
                                    </span>
                                    {entry.rating && (
                                        <div className="ml-auto flex gap-1">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i} className={`text-sm ${i < entry.rating! ? 'text-amber-400' : 'text-slate-600'}`}>
                                                    ★
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <h3 className="text-xl font-bold text-white mb-3">{entry.title}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">
                                    {entry.content}
                                </p>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
