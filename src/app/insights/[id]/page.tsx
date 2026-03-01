import { PrismaClient } from '@prisma/client'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowLeft, Download } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const prisma = new PrismaClient()

// Remove static params generation for dynamic usage to avoid Prisma SSR errors initially
export async function generateStaticParams() {
    return []
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const article = await prisma.article.findUnique({
        where: { id: resolvedParams.id }
    })

    if (!article) {
        notFound()
    }

    return (
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <Link href="/insights" className="inline-flex items-center text-sm text-slate-400 hover:text-white transition-colors mb-8">
                    <ArrowLeft size={16} className="mr-2" /> Back to Insights
                </Link>

                <div className="flex items-center gap-4 mb-6">
                    <span className="px-3 py-1 bg-[#b026ff]/10 text-[#b026ff] text-xs font-semibold uppercase tracking-wider rounded-full border border-[#b026ff]/20">
                        {article.category}
                    </span>
                    <time className="text-slate-400 text-sm">
                        {format(new Date(article.publishedDate), 'MMMM d, yyyy')}
                    </time>
                </div>

                <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">
                    {article.title}
                </h1>

                {article.coverImageUrl && (
                    <div className="relative w-full h-[300px] md:h-[400px] rounded-xl overflow-hidden mb-8 border border-[#1e293b] bg-gradient-to-br from-[#040b16] to-[#1e293b]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={article.coverImageUrl.includes('blob.vercel-storage.com')
                                ? `/api/blob?url=${encodeURIComponent(article.coverImageUrl)}`
                                : article.coverImageUrl
                            }
                            alt={article.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                <p className="text-xl text-slate-300 font-light border-l-4 border-[#007bff] pl-6 py-2 mb-8">
                    {article.executiveSummary}
                </p>

                {article.pdfUrl && (
                    <div className="mb-12 border-t border-b border-[#1e293b] py-6">
                        <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">Downloads</h4>
                        <a
                            href={`/api/blob?url=${encodeURIComponent(article.pdfUrl!)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-[#007bff] hover:text-[#0056b3] font-medium transition-colors"
                        >
                            <Download size={20} className="mr-2" />
                            Article PDF
                        </a>
                    </div>
                )}
            </div>

            <div
                className="prose prose-invert prose-lg max-w-none prose-headings:font-serif prose-headings:font-bold prose-p:text-white prose-a:text-[#007bff] hover:prose-a:text-[#0056b3] prose-table:border prose-table:border-[#1e293b] prose-th:px-4 prose-th:py-2 prose-th:bg-[#10203a] prose-th:text-white prose-td:px-4 prose-td:py-2 prose-td:border-t prose-td:border-[#1e293b] prose-img:rounded-xl"
                dangerouslySetInnerHTML={{ __html: article.content }}
            />
        </article>
    )
}
