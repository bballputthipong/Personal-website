'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Articles', href: '/insights' },
    { name: 'Projects & Research', href: '/portfolio' },
    { name: 'Life', href: '/life' },
    { name: 'Contact', href: '/contact' },
]

export default function Navigation() {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()
    const [scrolled, setScrolled] = useState(false)

    // Top header background logic
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50)
        }
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const isLightMode = false

    const getNavBackground = () => {
        if (!scrolled) return 'bg-transparent'
        return 'bg-[#040b16]/90 backdrop-blur-md border-b border-[#1e293b]'
    }

    const getTextColor = (isActive: boolean) => {
        return isActive ? '#ffffff' : '#94a3b8'
    }

    const brandColor = 'text-[#007bff]'
    const logoTextColor = 'text-white'
    const mobileIconColor = 'text-gray-300 hover:text-white'

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 ${getNavBackground()}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/" className={`font-sans text-xl sm:text-2xl font-bold tracking-tighter truncate max-w-[200px] md:max-w-none ${logoTextColor}`}>
                            <span className={brandColor}>Putthipong</span><span className="ml-[4px]">Sakunyangyuncharoen</span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:ml-6 md:flex md:space-x-8">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="relative text-sm font-medium transition-colors"
                                    style={{ color: getTextColor(isActive) }}
                                >
                                    {link.name}
                                    {isActive && (
                                        <motion.div
                                            layoutId="underline"
                                            className={`absolute left-0 top-full block h-[2px] w-full ${isLightMode ? 'bg-[#E3120B]' : 'bg-[#007bff]'}`}
                                        />
                                    )}
                                </Link>
                            )
                        })}
                    </div>

                    {/* Mobile menu button */}
                    <div className="flex items-center md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            aria-label={isOpen ? "Close menu" : "Open menu"}
                            className={`p-2 transition-colors ${mobileIconColor}`}
                        >
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden bg-[#040b16] border-b border-[#1e293b]">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
                            return (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`block px-3 py-2 rounded-md text-base font-medium ${isActive
                                        ? 'text-white bg-[#10203a]'
                                        : 'text-gray-300 hover:text-white hover:bg-[#10203a]'
                                        }`}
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
