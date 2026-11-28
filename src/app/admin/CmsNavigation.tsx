'use client'

import { BookOpenText, BriefcaseBusiness, House, LayoutDashboard, UserRound, Images } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { label: 'Dashboard', href: '/admin', Icon: LayoutDashboard },
  { label: 'Site content', href: '/admin/home', Icon: House },
  { label: 'Insights', href: '/admin/articles', Icon: BookOpenText },
  { label: 'Projects', href: '/admin/portfolio', Icon: BriefcaseBusiness },
  { label: 'Life', href: '/admin/life', Icon: Images },
  { label: 'About', href: '/admin/about', Icon: UserRound },
]

export default function CmsNavigation() {
  const pathname = usePathname()
  return <nav aria-label="CMS sections" className="cms-nav">
    {links.map(({ label, href, Icon }) => <Link key={href} href={href}
      aria-current={pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`)) ? 'page' : undefined}>
      <Icon size={17} aria-hidden="true" />{label}
    </Link>)}
  </nav>
}
