'use client'

import { useState, useEffect, useRef } from 'react'
import { Plus, Minus } from 'lucide-react'

interface ArticleSidebarBoxProps {
    label: string
    title: string
    content: string
}

const MAX_BLEED = 110
const MOBILE_BREAKPOINT = 800

export default function ArticleSidebarBox({ label, title, content }: ArticleSidebarBoxProps) {
    const [open, setOpen] = useState(false)
    const [isMobile, setMobile] = useState(false)
    const [bleed, setBleed] = useState(MAX_BLEED)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleResize = () => {
            const width = window.innerWidth
            setMobile(width < MOBILE_BREAKPOINT)

            if (containerRef.current && width >= MOBILE_BREAKPOINT) {
                // Calculate distance from the container's normal position to the left edge of the screen
                // We use a ghost parent or a trick to find the "natural" left
                const rect = containerRef.current.getBoundingClientRect()
                // Natural left = current left - current margin-left
                const currentMarginLeft = parseInt(containerRef.current.style.marginLeft || '0')
                const naturalLeft = rect.left - currentMarginLeft

                // Available space is naturalLeft, but we want to leave a tiny bit of margin (4px)
                const availableSpace = naturalLeft - 4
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

    const toggleBtn = (
        <button
            type="button"
            onClick={() => setOpen(o => !o)}
            aria-label={open ? 'Collapse' : 'Expand'}
            style={{
                width: 36, height: 36, borderRadius: '50%',
                background: '#111', color: '#fff',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background-color 0.2s',
            }}
        >
            {open ? <Minus size={16} strokeWidth={2.5} /> : <Plus size={16} strokeWidth={2.5} />}
        </button>
    )

    const labelRow = (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px 6px' }}>
            <span style={{ fontSize: 13, color: '#666', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'Arial, sans-serif' }}>
                {label || 'Sidebar'}
            </span>
            {toggleBtn}
        </div>
    )

    const titleBlock = (
        <div style={{ padding: open ? '0 16px 16px' : '0 16px 32px' }}>
            <div style={{
                fontFamily: 'Georgia, serif',
                fontSize: open ? (isMobile ? 22 : 26) : (isMobile ? 20 : 21),
                fontWeight: 700, color: '#111', lineHeight: 1.3,
                transition: 'font-size 0.3s ease',
            }}>
                {title}
            </div>
        </div>
    )

    const bodyBlock = (
        <div style={{ maxHeight: open ? 1500 : 0, overflow: 'hidden', transition: 'max-height 0.4s ease' }}>
            <div
                style={{
                    padding: '8px 16px 24px',
                    fontSize: 17, lineHeight: 1.8, color: '#222',
                    fontFamily: 'Arial, sans-serif',
                }}
                dangerouslySetInnerHTML={{ __html: content }}
            />
        </div>
    )

    if (isMobile) {
        return (
            <div
                style={{
                    width: '100%',
                    marginBottom: '32px', marginTop: '12px',
                    background: '#f0f0f0',
                    fontFamily: 'var(--font-dm-sans), var(--font-ibm-thai), sans-serif',
                    boxSizing: 'border-box',
                }}
            >
                {labelRow}
                {titleBlock}
                {bodyBlock}
            </div>
        )
    }

    const visiblePercent = open ? 100 : 32
    const width = `calc(${visiblePercent}% + ${bleed}px)`

    return (
        <div
            ref={containerRef}
            style={{
                float: open ? 'none' : 'left',
                clear: open ? 'both' : undefined,
                marginLeft: `-${bleed}px`,
                width: width,
                marginRight: open ? '0' : '32px',
                marginBottom: '32px',
                marginTop: '12px',
                background: '#f0f0f0',
                fontFamily: 'var(--font-dm-sans), var(--font-ibm-thai), sans-serif',
                boxSizing: 'border-box',
                transition: 'width 0.4s ease, margin-left 0.4s ease',
                position: 'relative',
                zIndex: 10,
            }}
        >
            {labelRow}
            {titleBlock}
            {bodyBlock}
            {open && <div style={{ clear: 'both' }} />}
        </div>
    )
}
