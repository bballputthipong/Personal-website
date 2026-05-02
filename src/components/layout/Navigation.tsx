'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown } from 'lucide-react'

const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Articles', href: '/insights', hasMegaMenu: true, type: 'articles' },
    { name: 'Projects & Research', href: '/portfolio' },
    { name: 'Life', href: '/life', hasMegaMenu: true, type: 'life' },
    { name: 'Contact', href: '/contact' },
]

interface TaxCategory {
    id: string
    name: string
    sections: { id: string; name: string }[]
}

export default function Navigation() {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()
    const router = useRouter()
    const [scrolled, setScrolled] = useState(false)
    const [megaMenuOpen, setMegaMenuOpen] = useState(false)
    const [megaMenuType, setMegaMenuType] = useState<'articles' | 'life' | null>(null)
    const [hoveredCategory, setHoveredCategory] = useState<string | null>(null)
    const [categories, setCategories] = useState<TaxCategory[]>([])
    const megaMenuRef = useRef<HTMLDivElement>(null)
    const megaMenuTimeout = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    // Fetch categories for mega-menu (cached in sessionStorage)
    useEffect(() => {
        const cacheKey = '__taxonomy_cache__'
        const cached = sessionStorage.getItem(cacheKey)
        if (cached) {
            try {
                const data = JSON.parse(cached)
                setCategories(data)
                const lifeCategoryNames = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture', 'LIFE']
                const articlesCats = data.filter((c: TaxCategory) => !lifeCategoryNames.includes(c.name))
                if (articlesCats.length > 0) setHoveredCategory(articlesCats[0].id)
                return
            } catch {}
        }
        fetch('/api/taxonomy')
            .then(r => r.json())
            .then(data => {
                if (Array.isArray(data)) {
                    sessionStorage.setItem(cacheKey, JSON.stringify(data))
                    setCategories(data)
                    const lifeCategoryNames = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture', 'LIFE']
                    const articlesCats = data.filter(c => !lifeCategoryNames.includes(c.name))
                    if (articlesCats.length > 0) setHoveredCategory(articlesCats[0].id)
                }
            })
            .catch(console.error)
    }, [])

    const openMegaMenu = (type: string) => {
        if (megaMenuTimeout.current) clearTimeout(megaMenuTimeout.current)
        setMegaMenuType(type as 'articles' | 'life')
        setMegaMenuOpen(true)
    }

    const closeMegaMenu = () => {
        megaMenuTimeout.current = setTimeout(() => setMegaMenuOpen(false), 200)
    }

    const lifeCategoryNames = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture', 'LIFE']
    const articleCats = categories.filter(c => !lifeCategoryNames.includes(c.name))
    const lifeCats = categories.filter(c => lifeCategoryNames.includes(c.name) && c.name !== 'LIFE')

    // For articles, hoveredCat defaults to the first article category
    const hoveredArticleCat = articleCats.find(c => c.id === hoveredCategory) || articleCats[0]
    // For life, hoveredCat defaults to the first life category
    const hoveredLifeCat = lifeCats.find(c => c.id === hoveredCategory) || lifeCats[0]

    return (
        <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#0a1526]/95 backdrop-blur-md border-b border-[#1e293b]' : 'bg-[#0a1526]'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className="font-sans text-xl sm:text-2xl font-bold tracking-tighter truncate max-w-[200px] md:max-w-none text-white whitespace-pre">
                            <span className="text-[#007bff]">Putthipong</span> Sakunyangyuncharoen
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:ml-6 md:flex md:space-x-8 h-full items-stretch">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
                            return (
                                <div
                                    key={link.name}
                                    className="relative flex items-center justify-center h-20 group"
                                    onMouseEnter={link.hasMegaMenu ? () => openMegaMenu(link.type!) : undefined}
                                    onMouseLeave={link.hasMegaMenu ? closeMegaMenu : undefined}
                                >
                                    <Link
                                        href={link.href}
                                        className="relative text-sm transition-colors flex items-center gap-1.5"
                                        style={{
                                            color: isActive ? '#ffffff' : '#94a3b8',
                                            fontWeight: isActive ? 600 : 500
                                        }}
                                    >
                                        {link.name}
                                        {link.hasMegaMenu && <ChevronDown size={14} className="opacity-50 group-hover:opacity-100 transition-opacity" />}
                                        {isActive && (
                                            <motion.div
                                                layoutId="underline"
                                                className="absolute -bottom-2.5 left-0 right-0 h-[2px] bg-[#007bff]"
                                            />
                                        )}
                                    </Link>
                                </div>
                            )
                        })}
                    </div>

                    {/* Mobile menu button */}
                    <div className="flex items-center md:hidden">
                        <button onClick={() => setIsOpen(!isOpen)} aria-label={isOpen ? "Close menu" : "Open menu"}
                            className="p-2 transition-colors text-slate-400 hover:text-white">
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* ─── Mega-Menu Dropdown (Desktop) ─────────────────────────────── */}
            <AnimatePresence>
                {megaMenuOpen && (megaMenuType === 'articles' ? articleCats.length > 0 : lifeCats.length > 0) && (
                    <motion.div
                        ref={megaMenuRef}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="hidden md:block absolute left-0 right-0 top-full bg-[#0a1526] border-t border-[#1e293b] shadow-2xl"
                        onMouseEnter={() => { if (megaMenuTimeout.current) clearTimeout(megaMenuTimeout.current) }}
                        onMouseLeave={closeMegaMenu}
                    >
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                            {megaMenuType === 'articles' ? (
                                /* Articles Mega Menu */
                                <div className="flex gap-8">
                                    <div className="w-64 border-r border-[#1e293b] pr-6">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Categories</p>
                                        <div className="space-y-1">
                                            {articleCats.map(cat => (
                                                <Link
                                                    key={cat.id}
                                                    href={`/insights?category=${encodeURIComponent(cat.name)}`}
                                                    onMouseEnter={() => setHoveredCategory(cat.id)}
                                                    onClick={() => closeMegaMenu()}
                                                    className={`block w-full text-left px-3 py-2 text-sm font-medium transition-all ${hoveredArticleCat?.id === cat.id
                                                        ? 'text-white bg-[#1e293b] border-l-2 border-[#007bff]'
                                                        : 'text-slate-400 hover:text-white border-l-2 border-transparent'}`}
                                                >
                                                    {cat.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        {hoveredArticleCat && (
                                            <>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">{hoveredArticleCat.name} — Sections</p>
                                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                                    {hoveredArticleCat.sections.map(sec => (
                                                        <Link
                                                            key={sec.id}
                                                            href={`/insights?category=${encodeURIComponent(hoveredArticleCat.name)}&section=${encodeURIComponent(sec.name)}`}
                                                            onClick={closeMegaMenu}
                                                            className="px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-[#1e293b] transition-all border border-transparent hover:border-[#1e293b]"
                                                        >
                                                            {sec.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                /* Life Mega Menu */
                                <div className="flex gap-8">
                                    <div className="w-64 border-r border-[#1e293b] pr-6">
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">Categories</p>
                                        <div className="space-y-1">
                                            {lifeCats.map(cat => (
                                                <Link
                                                    key={cat.id}
                                                    href={`/life?category=${encodeURIComponent(cat.name)}`}
                                                    onMouseEnter={() => setHoveredCategory(cat.id)}
                                                    onClick={() => closeMegaMenu()}
                                                    className={`block w-full text-left px-3 py-2 text-sm font-medium transition-all ${hoveredLifeCat?.id === cat.id
                                                        ? 'text-white bg-[#1e293b] border-l-2 border-[#007bff]'
                                                        : 'text-slate-400 hover:text-white border-l-2 border-transparent'}`}
                                                >
                                                    {cat.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        {hoveredLifeCat && (
                                            <>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4">{hoveredLifeCat.name} — Sections</p>
                                                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
                                                    {hoveredLifeCat.sections.map(sec => (
                                                        <Link
                                                            key={sec.id}
                                                            href={`/life?category=${encodeURIComponent(hoveredLifeCat.name)}&section=${encodeURIComponent(sec.name)}`}
                                                            onClick={closeMegaMenu}
                                                            className="px-4 py-3 text-sm text-slate-300 hover:text-white hover:bg-[#1e293b] transition-all border border-transparent hover:border-[#1e293b]"
                                                        >
                                                            {sec.name}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Bottom Quick Links */}
                            <div className="mt-6 pt-4 border-t border-[#1e293b] flex gap-4">
                                <Link href={megaMenuType === 'articles' ? "/insights" : "/life"} onClick={closeMegaMenu}
                                    className="text-xs text-[#007bff] hover:text-white font-semibold uppercase tracking-wider transition-colors">
                                    {megaMenuType === 'articles' ? 'View All Articles →' : 'View Life Overview →'}
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ─── Mobile Menu ──────────────────────────────────────────────── */}
            {isOpen && (
                <div className="md:hidden bg-[#0a1526] border-b border-[#1e293b] shadow-lg max-h-[80vh] overflow-y-auto">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))

                            if (link.hasMegaMenu) {
                                const isArticles = link.type === 'articles'
                                const menuItems = isArticles ? articleCats : lifeCats

                                return (
                                    <div key={link.name}>
                                        <div className="flex items-center">
                                            <Link
                                                href={link.href}
                                                onClick={() => setIsOpen(false)}
                                                className={`flex-1 block px-3 py-2 text-base font-medium ${isActive
                                                    ? 'text-white bg-[#1e293b]'
                                                    : 'text-slate-400 hover:text-white hover:bg-[#1e293b]'}`}
                                            >
                                                {link.name}
                                            </Link>
                                        </div>

                                        <div className="ml-4 pl-3 border-l-2 border-[#1e293b] space-y-0.5 pb-2">
                                            {menuItems.map(item => (
                                                <Link
                                                    key={item.id}
                                                    href={`/${isArticles ? 'insights' : 'life'}?category=${encodeURIComponent(item.name)}`}
                                                    onClick={() => setIsOpen(false)}
                                                    className="block px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors"
                                                >
                                                    {item.name}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )
                            }

                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`block px-3 py-2 text-base font-medium ${isActive
                                        ? 'text-white bg-[#1e293b]'
                                        : 'text-slate-400 hover:text-white hover:bg-[#1e293b]'}`}
                                >
                                    {link.name}
                                </Link>
                            )
                        })}
                    </div>
                </div>
            )}
        </nav>
    )
}
