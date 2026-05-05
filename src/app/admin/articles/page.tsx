import prisma from '@/lib/prisma'
import { deleteArticle } from '@/app/actions/article'
import { Trash2, Pencil } from 'lucide-react'
import Link from 'next/link'
import AdminArticleForm from './AdminArticleForm'

export const dynamic = 'force-dynamic';


export default async function AdminArticlesPage() {
    const articles = await prisma.article.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div>
            <h1 className="text-3xl font-serif text-[#051c2c] mb-8">Manage Insights</h1>

            <div className="flex flex-col gap-12">
                <div className="w-full bg-white p-6 border border-slate-200 shadow-sm">
                    <h2 className="text-xl font-bold text-[#051c2c] mb-6">Create New Article</h2>
                    <AdminArticleForm />
                </div>

                {/* Article List */}
                <div className="w-full space-y-4">
                    <h2 className="text-xl font-bold text-[#051c2c] mb-6 border-t border-slate-200 pt-8">Published Articles</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {articles.map((article: any) => (
                            <div key={article.id} className="bg-white p-4 border border-slate-200 flex flex-col justify-between items-start group relative hover:border-[#051c2c] hover:shadow-md transition-all">
                                <div className="mb-4">
                                    <span className="text-xs text-[#00508F] font-bold uppercase tracking-wider">{article.category}</span>
                                    <h3 className="text-lg font-medium text-[#051c2c] line-clamp-2 mt-1 mb-2">{article.title}</h3>
                                    <p className="text-sm text-slate-500 line-clamp-3">{article.executiveSummary}</p>
                                </div>
                                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                                    <Link href={`/admin/articles/${article.id}/edit`} className="bg-white/80 backdrop-blur text-slate-400 hover:text-blue-600 hover:bg-blue-50 p-2 border border-slate-200 hover:border-blue-200 transition-all">
                                        <Pencil size={16} />
                                    </Link>
                                    <form action={async () => {
                                        'use server'
                                        await deleteArticle(article.id)
                                    }}>
                                        <button type="submit" title="Delete Article" className="bg-white/80 backdrop-blur text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 border border-slate-200 hover:border-red-200 transition-all">
                                            <Trash2 size={16} />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                    {articles.length === 0 && <p className="text-slate-500">No articles published yet.</p>}
                </div>
            </div>
        </div>
    )
}
