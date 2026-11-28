import Link from 'next/link'
import AdminArticleForm from '../AdminArticleForm'

export default function NewArticlePage() {
  return <div>
    <header className="cms-page-heading">
      <div><Link href="/admin/articles" className="text-link">All articles</Link><h1>New article</h1><p>Write, set the publication details, then preview the article before publishing.</p></div>
    </header>
    <AdminArticleForm />
  </div>
}
