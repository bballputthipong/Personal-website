'use client'

import { useState, useEffect, useRef } from 'react'
import { Download } from 'lucide-react'

interface ArticleDownloadCardProps {
    pdfUrl: string
    title: string
    coverImageUrl?: string
    pdfTitle?: string
    pdfLinkText?: string
    pdfLabel?: string
}

const MAX_BLEED = 110
const MOBILE_BREAKPOINT = 800

export default function ArticleDownloadCard({ pdfUrl, title, coverImageUrl, pdfTitle, pdfLinkText, pdfLabel }: ArticleDownloadCardProps) {
    const [isMobile, setMobile] = useState(false)
    const [bleed, setBleed] = useState(MAX_BLEED)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth
            setMobile(width < MOBILE_BREAKPOINT)

            if (containerRef.current && width >= MOBILE_BREAKPOINT) {
                // Calculate distance from natural right to screen edge
                const rect = containerRef.current.getBoundingClientRect()
                const currentMarginRight = Math.abs(parseInt(containerRef.current.style.marginRight || '0'))
                const naturalRight = rect.right - currentMarginRight
                
                const availableSpace = width - naturalRight - 4
                setBleed(Math.min(MAX_BLEED, Math.max(0, availableSpace)))
            }
        }

        handleResize()
        window.addEventListener('resize', handleResize)
        const timer = setTimeout(handleResize, 100)
        
        return () => {
            window.removeEventListener('resize', handleResize)
            clearTimeout(timer)
        }
    }, [])

    if (!pdfUrl) return null

    const content = (
        <div style={{ background: '#fff' }}>
            <div style={{ 
                marginBottom: '24px', 
                borderBottom: '1.5px solid #000', 
                paddingBottom: '8px' 
            }}>
                <span style={{ 
                    fontSize: 15, 
                    color: '#000', 
                    fontWeight: 500, 
                    fontFamily: 'Arial, sans-serif'
                }}>
                    {pdfLabel || 'DOWNLOADS'}
                </span>
            </div>

            {coverImageUrl && (
                <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coverImageUrl} alt={pdfTitle || title} style={{ maxWidth: '100%', height: 'auto', display: 'block' }} />
                </div>
            )}

            <div style={{
                fontSize: 22, 
                lineHeight: 1.4, 
                color: '#000',
                fontWeight: 400,
                fontFamily: 'Georgia, serif',
                marginBottom: '20px'
            }}>
                {pdfTitle || title}
            </div>

            <div>
                <a 
                    href={pdfUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        color: '#4285F4',
                        textDecoration: 'none',
                        fontSize: 16,
                        fontWeight: 400,
                        fontFamily: 'Arial, sans-serif',
                        transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.7' }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '1' }}
                >
                    <Download size={18} style={{ marginRight: '8px', strokeWidth: 1.5 }} />
                    {pdfLinkText || 'Full Report (32 pages)'}
                </a>
            </div>
        </div>
    )

    if (isMobile) {
        return (
            <div 
                style={{
                    width: '100%',
                    marginBottom: '32px',
                    boxSizing: 'border-box',
                }}
            >
                {content}
            </div>
        )
    }

    return (
        <div 
            ref={containerRef}
            style={{
                float: 'right',
                marginRight: `-${bleed}px`,
                width: `calc(32% + ${bleed}px)`,
                marginLeft: '32px',
                marginBottom: '24px',
                boxSizing: 'border-box',
                transition: 'width 0.4s ease, margin-right 0.4s ease',
                position: 'relative',
                zIndex: 10,
            }}
        >
            {content}
        </div>
    )
}
