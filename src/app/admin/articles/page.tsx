import { PrismaClient } from '@prisma/client'
import { deleteArticle } from '@/app/actions/article'
import { Trash2 } from 'lucide-react'
import AdminArticleForm from './AdminArticleForm'

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient()

export default async function AdminArticlesPage() {
    const articles = await prisma.article.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div>
            <h1 className="text-3xl font-serif text-white mb-8">Manage Insights</h1>

            <div className="flex flex-col gap-12">
                <div className="w-full bg-[#0a1526] p-6 rounded-xl border border-[#1e293b]">
                    <h2 className="text-xl font-bold text-white mb-6">Create New Article</h2>
                    <AdminArticleForm />
                </div>

                {/* Article List */}
                <div className="w-full space-y-4">
                    <h2 className="text-xl font-bold text-white mb-6 border-t border-[#1e293b] pt-8">Published Articles</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {articles.map((article: any) => (
                            <div key={article.id} className="bg-[#0a1526] p-4 rounded-xl border border-[#1e293b] flex flex-col justify-between items-start group relative hover:border-[#334155] transition-colors">
                                <div className="mb-4">
                                    <span className="text-xs text-[#b026ff] font-bold uppercase tracking-wider">{article.category}</span>
                                    <h3 className="text-lg font-medium text-white line-clamp-2 mt-1 mb-2">{article.title}</h3>
                                    <p className="text-sm text-slate-500 line-clamp-3">{article.executiveSummary}</p>
                                </div>
                                <form action={async () => {
                                    'use server'
                                    await deleteArticle(article.id)
                                }} className="absolute top-4 right-4">
                                    <button type="submit" title="Delete Article" className="bg-[#1e293b]/80 backdrop-blur text-slate-400 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                                        <Trash2 size={16} />
                                    </button>
                                </form>
                            </div>
                        ))}
                    </div>
                    {articles.length === 0 && <p className="text-slate-500">No articles published yet.</p>}
                </div>
            </div>
        </div>
    )
}
