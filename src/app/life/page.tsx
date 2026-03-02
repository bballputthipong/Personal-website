import { PrismaClient } from '@prisma/client'
import { Book, Dumbbell, Mountain, Plane } from 'lucide-react'
import Link from 'next/link'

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
    'Book': 'text-[#00508F]',
    'Run': 'text-[#00508F]',
    'Climb': 'text-[#00508F]',
    'Travel': 'text-[#00508F]',
    'Default': 'text-slate-500'
}

export default async function LifePage() {
    const entries = await prisma.life.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className="min-h-screen pb-20 pt-8 bg-white text-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <header className="mb-12 border-b-2 border-slate-200 pb-8 pt-4">
                    <h1 className="mb-4 text-4xl md:text-5xl font-serif font-bold text-[#111111] tracking-tight">
                        Personal Pursuits
                    </h1>
                    <p className="text-xl font-sans font-light text-slate-600 max-w-3xl">
                        Tracking the balancing act: climbing routes, marathon miles, travel reflections, and reading lists.
                    </p>
                </header>

                {/* Responsive Bento-style Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {entries.map((entry: any) => {
                        const Icon = iconMap[entry.postType] || iconMap['Default']
                        const colorClass = colorMap[entry.postType] || colorMap['Default']

                        return (
                            <Link href={`/life/${entry.id}`} key={entry.id} className="flex flex-col bg-white border border-slate-200 overflow-hidden hover:border-[#051c2c] transition-colors group">
                                {entry.imageUrl && (
                                    <div className="relative w-full aspect-video sm:aspect-square md:aspect-video lg:aspect-square overflow-hidden bg-slate-100">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={entry.imageUrl}
                                            alt={entry.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-60" />
                                    </div>
                                )}

                                <div className="p-6 flex flex-col flex-grow">
                                    <div className="flex items-center gap-3 mb-4 border-b border-slate-200 pb-4">
                                        <div className={`p-2 bg-slate-50 border border-slate-200 ${colorClass}`}>
                                            <Icon size={20} />
                                        </div>
                                        <span className={`text-[11px] font-bold uppercase tracking-widest ${colorClass}`}>
                                            {entry.postType}
                                        </span>
                                        {entry.rating && (
                                            <div className="ml-auto flex gap-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <span key={i} className={`text-sm ${i < entry.rating! ? 'text-[#00508F]' : 'text-slate-300'}`}>
                                                        ★
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-serif font-bold text-[#111111] mb-3 group-hover:text-[#00508F] transition-colors line-clamp-2">{entry.title}</h3>
                                    <p className="text-slate-600 text-sm leading-relaxed flex-grow line-clamp-4">
                                        {entry.content}
                                    </p>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
