import Link from 'next/link'
import { LayoutDashboard, FileText, Briefcase, Activity, User } from 'lucide-react'

const adminLinks = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Insights', href: '/admin/articles', icon: FileText },
    { name: 'Portfolio', href: '/admin/portfolio', icon: Briefcase },
    { name: 'Personal Life', href: '/admin/life', icon: Activity },
    { name: 'About Page', href: '/admin/about', icon: User },
]

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-[calc(100vh-80px)] mt-20 bg-slate-50">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-50 border-r border-slate-200 hidden md:block">
                <div className="p-6">
                    <h2 className="text-xl font-serif font-bold text-[#051c2c] mb-6">CMS Admin</h2>
                    <nav className="space-y-2">
                        {adminLinks.map((link) => {
                            const Icon = link.icon
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="flex items-center space-x-3 text-slate-600 hover:text-[#051c2c] hover:bg-white px-4 py-3 transition-colors border-l-2 border-transparent hover:border-[#051c2c]"
                                >
                                    <Icon size={20} />
                                    <span>{link.name}</span>
                                </Link>
                            )
                        })}
                    </nav>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    )
}
