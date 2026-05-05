import prisma from '@/lib/prisma'
import AdminArticleForm from '../../AdminArticleForm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const article = await prisma.article.findUnique({
        where: { id },
        include: {
            categories: true,
            sections: true,
            tags: { include: { tag: true } }
        }
    })

    if (!article) return notFound()

    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <Link href="/admin/articles" className="text-slate-500 hover:text-[#051c2c] transition-colors">
                    <ArrowLeft size={24} />
                </Link>
                <h1 className="text-3xl font-serif text-[#051c2c]">Edit Insight</h1>
            </div>

            <div className="w-full bg-white p-6 border border-slate-200 shadow-sm">
                <AdminArticleForm initialData={article} />
            </div>
        </div>
    )
}
