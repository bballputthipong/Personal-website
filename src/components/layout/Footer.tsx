import Link from 'next/link'
import { Linkedin, Mail, Github } from 'lucide-react'

export default function Footer() {
    return (
        <footer className="bg-[#0a1526] border-t border-[#1e293b] py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 font-sans">

                    {/* Column 1: Brand & Connect */}
                    <div className="col-span-1">
                        <Link href="/" className="font-sans text-xl sm:text-2xl font-bold tracking-tighter text-white block mb-2">
                            <span className="text-[#007bff]">Putthipong</span> Sakunyangyuncharoen
                        </Link>
                        <p className="text-sm text-slate-400 mb-6">
                            Strategy & Data Professional
                        </p>
                        <div className="flex space-x-6">
                            <a href="mailto:Putthipongsakun.work@gmail.com" className="text-slate-400 hover:text-[#007bff] transition-colors">
                                <span className="sr-only">Email</span>
                                <Mail size={20} />
                            </a>
                            <a href="https://www.linkedin.com/in/putthipong-sakunyangyuncheroen-4464b6223/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#007bff] transition-colors">
                                <span className="sr-only">LinkedIn</span>
                                <Linkedin size={20} />
                            </a>
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#007bff] transition-colors">
                                <span className="sr-only">GitHub</span>
                                <Github size={20} />
                            </a>
                        </div>
                    </div>

                    {/* Column 2: Main Menu */}
                    <div className="col-span-1">
                        <h3 className="text-white font-semibold mb-4 tracking-wider uppercase text-sm">Main Menu</h3>
                        <ul className="space-y-3 text-sm text-slate-400">
                            <li><Link href="/" className="hover:text-[#007bff] transition-colors">Home</Link></li>
                            <li><Link href="/about" className="hover:text-[#007bff] transition-colors">About</Link></li>
                            <li><Link href="/portfolio" className="hover:text-[#007bff] transition-colors">Projects & Research</Link></li>
                            <li><Link href="/insights" className="hover:text-[#007bff] transition-colors">Articles</Link></li>
                            <li><Link href="/life" className="hover:text-[#007bff] transition-colors">Personal Life</Link></li>
                            <li><Link href="/contact" className="hover:text-[#007bff] transition-colors">Contact</Link></li>
                        </ul>
                    </div>

                    {/* Column 3: Categories */}
                    <div className="col-span-1">
                        <h3 className="text-white font-semibold mb-4 tracking-wider uppercase text-sm">Categories</h3>
                        <ul className="space-y-3 text-sm text-slate-400">
                            <li><Link href="/insights?category=Macroeconomics" className="hover:text-[#007bff] transition-colors">Macroeconomics</Link></li>
                            <li><Link href="/insights?category=Financial+Markets" className="hover:text-[#007bff] transition-colors">Financial Markets</Link></li>
                            <li><Link href="/insights?category=Technology+%26+AI" className="hover:text-[#007bff] transition-colors">Data / AI</Link></li>
                            <li><Link href="/insights?category=Strategy" className="hover:text-[#007bff] transition-colors">Research Summaries</Link></li>
                        </ul>
                    </div>

                    {/* Column 4: Utilities */}
                    <div className="col-span-1">
                        <h3 className="text-white font-semibold mb-4 tracking-wider uppercase text-sm">Utilities</h3>
                        <ul className="space-y-3 text-sm text-slate-400">
                            <li><Link href="/admin" className="hover:text-[#007bff] transition-colors">Admin Login</Link></li>
                        </ul>
                    </div>

                </div>

                <div className="mt-16 border-t border-gray-800 pt-8 flex text-sm text-slate-500 font-sans">
                    <p>&copy; 2026 Putthipong Sakunyangyuncharoen. All rights reserved.</p>
                </div>
            </div>
        </footer>
    )
}
