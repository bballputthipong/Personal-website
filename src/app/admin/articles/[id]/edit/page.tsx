import prisma from '@/lib/prisma'
import AdminArticleForm from '../../AdminArticleForm'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const article = await prisma.article.findUnique({
        where: { id },
        include: {
            categories: { include: { category: true } },
            sections: true,
            tags: { include: { tag: true } }
        }
    })

    if (!article) return notFound()

    const categories = [...article.categories].sort((a, b) => Number(b.category.name === article.category) - Number(a.category.name === article.category))

    return <div>
        <header className="cms-page-heading">
            <div><Link href="/admin/articles" className="text-link">All articles</Link><h1>Edit article</h1><p>{article.title}</p></div>
            <Link href={'/insights/' + id} className="button cms-secondary" target="_blank" rel="noreferrer">View published article</Link>
        </header>
        <AdminArticleForm initialData={{ ...article, categories }} />
    </div>
}
