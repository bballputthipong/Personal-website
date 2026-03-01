import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
    const articlesCount = await prisma.article.count()
    const portfolioCount = await prisma.portfolio.count()
    const lifeCount = await prisma.life.count()

    return (
        <div>
            <h1 className="text-3xl font-serif text-white mb-8">Dashboard Overview</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Insights Card */}
                <div className="bg-[#0a1526] border border-[#1e293b] rounded-xl p-6 shadow-lg">
                    <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Total Insights</h3>
                    <p className="text-4xl font-bold text-white">{articlesCount}</p>
                </div>

                {/* Portfolio Card */}
                <div className="bg-[#0a1526] border border-[#1e293b] rounded-xl p-6 shadow-lg">
                    <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Portfolio Projects</h3>
                    <p className="text-4xl font-bold text-[#007bff]">{portfolioCount}</p>
                </div>

                {/* Life Card */}
                <div className="bg-[#0a1526] border border-[#1e293b] rounded-xl p-6 shadow-lg">
                    <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Life Entries</h3>
                    <p className="text-4xl font-bold text-[#b026ff]">{lifeCount}</p>
                </div>
            </div>
        </div>
    )
}
