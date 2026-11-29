import '@/components/admin/image-crop.css'
import Link from 'next/link'
import { isAdmin } from '@/lib/admin-session'
import { logout } from '@/app/actions/auth'
import { ArrowUpRight, LogOut } from 'lucide-react'
import CmsNavigation from './CmsNavigation'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!await isAdmin()) return children
  return (
    <div className="admin-wrap">
      <header className="cms-header">
        <div className="shell">
          <Link href="/admin" className="brand"><span className="brand-mark" aria-hidden="true">P<span>.</span></span> Content Studio</Link>
          <Link href="/" className="cms-header-action">View site <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <form action={logout}><button className="cms-header-action"><LogOut size={15} aria-hidden="true" /> Sign out</button></form>
        </div>
      </header>
      <div className="shell cms-layout">
        <CmsNavigation />
        <div className="cms-main">{children}</div>
      </div>
    </div>
  )
}
