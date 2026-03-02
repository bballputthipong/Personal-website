import { PrismaClient } from '@prisma/client'
import { FileText, Briefcase, Heart, LayoutDashboard } from 'lucide-react'

const prisma = new PrismaClient()

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const articlesCount = await prisma.article.count()
    const portfolioCount = await prisma.portfolio.count()
    const lifeCount = await prisma.life.count()

    return (
        <div>
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-200">
                <LayoutDashboard className="text-[#00508F]" size={28} />
                <h1 className="text-3xl font-serif text-[#0a1526]">Dashboard Overview</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Insights Card */}
                <div className="bg-white border-l-4 border-l-[#00508F] border-y border-r border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-2 group-hover:text-[#00508F] transition-colors">Total Insights</h3>
                            <p className="text-4xl font-black font-sans text-[#0a1526]">{articlesCount}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-full text-[#00508F]">
                            <FileText size={24} />
                        </div>
                    </div>
                </div>

                {/* Portfolio Card */}
                <div className="bg-white border-l-4 border-l-[#051c2c] border-y border-r border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-2 group-hover:text-[#051c2c] transition-colors">Portfolio Projects</h3>
                            <p className="text-4xl font-black font-sans text-[#0a1526]">{portfolioCount}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-full text-[#051c2c]">
                            <Briefcase size={24} />
                        </div>
                    </div>
                </div>

                {/* Life Card */}
                <div className="bg-white border-l-4 border-l-slate-400 border-y border-r border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-slate-500 text-xs font-semibold uppercase tracking-widest mb-2 group-hover:text-slate-700 transition-colors">Life Entries</h3>
                            <p className="text-4xl font-black font-sans text-[#0a1526]">{lifeCount}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-full text-slate-500">
                            <Heart size={24} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
