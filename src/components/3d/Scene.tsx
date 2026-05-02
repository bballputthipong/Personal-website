'use client'

import { useState, useEffect, useRef } from 'react'

interface Blob {
    x: number; y: number
    vx: number; vy: number
    friction: number; spring: number
    color: string; size: number
    glowColor: string
}

export default function Scene() {
    const [mounted, setMounted] = useState(false)
    const [isMoving, setIsMoving] = useState(false)

    const blobsData = useRef<Blob[]>([
        { x: 0, y: 0, vx: 0, vy: 0, friction: 0.90, spring: 0.030, color: '#38bdf8', size: 800, glowColor: 'rgba(56,189,248,0.20)' },
        { x: 0, y: 0, vx: 0, vy: 0, friction: 0.92, spring: 0.022, color: '#2dd4bf', size: 900, glowColor: 'rgba(45,212,191,0.18)' },
        { x: 0, y: 0, vx: 0, vy: 0, friction: 0.88, spring: 0.015, color: '#818cf8', size: 1000, glowColor: 'rgba(129,140,248,0.18)' },
        { x: 0, y: 0, vx: 0, vy: 0, friction: 0.94, spring: 0.010, color: '#60a5fa', size: 1150, glowColor: 'rgba(96,165,250,0.15)' },
        { x: 0, y: 0, vx: 0, vy: 0, friction: 0.91, spring: 0.028, color: '#a78bfa', size: 700, glowColor: 'rgba(167,139,250,0.18)' },
    ])

    // Each blob has unique phase offsets AND blend ratio so they follow mouse at different distances
    const blobPhases = useRef([
        { px: 0.0, py: 1.3, sx: 1800, sy: 2200, mouseBlend: 0.95 },  // leads — closest to mouse
        { px: 2.1, py: 0.7, sx: 2400, sy: 1800, mouseBlend: 0.75 },  // mid
        { px: 4.2, py: 3.0, sx: 1500, sy: 2800, mouseBlend: 0.55 },  // lags — furthest
        { px: 1.5, py: 5.1, sx: 3000, sy: 2000, mouseBlend: 0.40 },  // very slow
        { px: 3.8, py: 2.4, sx: 2000, sy: 2600, mouseBlend: 0.70 },  // medium
    ])

    const rafRef = useRef<number>(0)
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)
    const mousePosRef = useRef({ x: 0, y: 0 })
    const isMovingRef = useRef(false)

    // DOM Refs to avoid React renders at 60fps
    const blobRefs = useRef<(HTMLDivElement | null)[]>([])
    const streak1Ref = useRef<HTMLDivElement>(null)
    const streak2Ref = useRef<HTMLDivElement>(null)
    const streak3Ref = useRef<HTMLDivElement>(null)
    const spotlightRef = useRef<HTMLDivElement>(null)
    const dustRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setMounted(true)
        const cx = window.innerWidth / 2
        const cy = window.innerHeight / 2
        mousePosRef.current = { x: cx, y: cy }
        // Spread blobs to different starting positions so they look alive immediately
        const startPositions = [
            { x: cx * 0.6, y: cy * 0.5 },
            { x: cx * 1.4, y: cy * 0.7 },
            { x: cx * 0.8, y: cy * 1.5 },
            { x: cx * 1.3, y: cy * 1.3 },
            { x: cx * 1.0, y: cy * 0.3 },
        ]
        blobsData.current.forEach((b, i) => {
            b.x = startPositions[i].x
            b.y = startPositions[i].y
        })
    }, [])

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const pos = { x: e.clientX, y: e.clientY }
            mousePosRef.current = pos
            setIsMoving(true)
            isMovingRef.current = true

            if (timeoutRef.current) clearTimeout(timeoutRef.current)
            timeoutRef.current = setTimeout(() => {
                setIsMoving(false)
                isMovingRef.current = false
            }, 2500)
        }
        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [])

    // Physics loop
    useEffect(() => {
        if (!mounted) return

        const animate = (time: number) => {
            const mp = mousePosRef.current
            const moving = isMovingRef.current
            const w = window.innerWidth
            const h = window.innerHeight

            // 1. Update Blobs — each blob targets an autonomous wandering point,
            //    which blends toward the mouse when the mouse is moving.
            blobsData.current.forEach((blob, i) => {
                const ph = blobPhases.current[i]

                // Autonomous wandering target (large amplitude — very visible movement)
                const autoX = w * 0.5 + Math.sin(time / ph.sx + ph.px) * w * 0.46
                const autoY = h * 0.5 + Math.cos(time / ph.sy + ph.py) * h * 0.42

                // Each blob blends toward mouse at a different ratio so they spread out
                // instead of piling up at the same point (which causes bright white blowout)
                const blendMouse = moving ? ph.mouseBlend : 0.0
                const tx = autoX * (1 - blendMouse) + mp.x * blendMouse
                const ty = autoY * (1 - blendMouse) + mp.y * blendMouse

                const ax = (tx - blob.x) * blob.spring
                const ay = (ty - blob.y) * blob.spring

                blob.vx += ax
                blob.vy += ay
                blob.vx *= blob.friction
                blob.vy *= blob.friction

                blob.x += blob.vx
                blob.y += blob.vy

                if (blobRefs.current[i]) {
                    const speed = Math.sqrt(blob.vx * blob.vx + blob.vy * blob.vy)
                    const stretch = 1 + speed * 0.003
                    const angle = Math.atan2(blob.vy, blob.vx) * (180 / Math.PI)

                    blobRefs.current[i]!.style.transform = `translate(${blob.x - blob.size / 2}px, ${blob.y - blob.size / 2}px) rotate(${angle}deg) scaleX(${stretch}) scaleY(${1 / Math.sqrt(stretch)}) rotate(${-angle}deg)`
                }
            })

            // 2. Update Streaks — use time-based autonomous movement too
            if (streak1Ref.current) {
                const mx = moving ? (mp.x / w) * 18 - 9 : Math.sin(time / 4000) * 12
                const my = moving ? (mp.y - h / 2) * 0.08 : Math.cos(time / 5000) * 30
                streak1Ref.current.style.transform = `rotate(${mx}deg) translateY(${my}px)`
            }
            if (streak2Ref.current) {
                const rx = moving ? (mp.y / h) * -14 + 7 : Math.cos(time / 3500) * -10
                const ry = moving ? (mp.x - w / 2) * -0.04 : Math.sin(time / 4500) * -20
                streak2Ref.current.style.transform = `rotate(${rx}deg) translateY(${ry}px)`
            }
            if (streak3Ref.current) {
                const sx = moving ? (mp.x / w) * 10 - 5 : Math.sin(time / 5500) * 8
                const sy = moving ? (mp.y - h / 2) * 0.05 : Math.cos(time / 3800) * 15
                streak3Ref.current.style.transform = `rotate(${sx}deg) translateY(${sy}px)`
            }
            if (spotlightRef.current) {
                spotlightRef.current.style.background = `radial-gradient(650px circle at ${mp.x}px ${mp.y}px, rgba(56,189,248,0.1) 0%, transparent 50%)`
            }
            if (dustRef.current) {
                dustRef.current.style.transform = `translate(${(mp.x - w / 2) * -0.008}px, ${(mp.y - h / 2) * -0.008}px)`
            }

            rafRef.current = requestAnimationFrame(animate)
        }

        rafRef.current = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(rafRef.current)
    }, [mounted])

    if (!mounted) return <div className="absolute inset-0 -z-10 bg-[#0a1526]" />

    return (
        <div className="absolute inset-0 -z-10 overflow-hidden bg-[#0a1526]">

            {/* ── Layer 1: Silk Light Streaks ────────────────────────── */}
            <div className="absolute inset-0 opacity-[0.25] pointer-events-none">
                <div ref={streak1Ref} className="absolute w-[160%] h-[2px] blur-[2px]"
                    style={{
                        top: '35%', left: '-30%',
                        background: 'linear-gradient(90deg, transparent 0%, rgba(14,165,233,0.5) 30%, rgba(45,212,191,0.3) 70%, transparent 100%)',
                        willChange: 'transform'
                    }} />
                <div ref={streak2Ref} className="absolute w-[160%] h-[1px] blur-[1px]"
                    style={{
                        top: '55%', left: '-30%',
                        background: 'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.35) 40%, rgba(59,130,246,0.25) 60%, transparent 100%)',
                        willChange: 'transform'
                    }} />
                <div ref={streak3Ref} className="absolute w-[140%] h-[1px] blur-[1px]"
                    style={{
                        top: '75%', left: '-20%',
                        background: 'linear-gradient(90deg, transparent 0%, rgba(139,92,246,0.3) 50%, transparent 100%)',
                        willChange: 'transform'
                    }} />
            </div>

            {/* ── Layer 2: Physics Aurora Blobs ──────────────────────── */}
            <div className="absolute inset-0 z-10 blur-[70px]" style={{ opacity: isMoving ? 0.82 : 0.78, transition: 'opacity 1.5s ease' }}>
                {blobsData.current.map((blob, i) => (
                    <div
                        key={i}
                        // @ts-ignore
                        ref={el => blobRefs.current[i] = el}
                        className="absolute top-0 left-0 rounded-full mix-blend-screen"
                        style={{
                            width: blob.size,
                            height: blob.size,
                            background: `radial-gradient(circle, ${blob.color} 0%, ${blob.glowColor} 40%, transparent 72%)`,
                            willChange: 'transform',
                            transform: `translate(${blob.x - blob.size / 2}px, ${blob.y - blob.size / 2}px)` // Initial render state
                        }}
                    />
                ))}
            </div>

            {/* ── Layer 3: Cursor Spotlight ──────────────────────────── */}
            <div
                ref={spotlightRef}
                className="absolute inset-0 z-20 pointer-events-none"
                style={{ willChange: 'background' }}
            />

            {/* ── Layer 4: Depth Texture ─────────────────────────────── */}
            <div className="absolute inset-0 pointer-events-none z-30">
                <div className="absolute inset-0 opacity-[0.04]"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

                <div
                    ref={dustRef}
                    className="absolute inset-0 opacity-[0.2]"
                    style={{
                        backgroundImage: `radial-gradient(circle at center, rgba(255,255,255,0.8) 0.4px, transparent 0.8px)`,
                        backgroundSize: '120px 120px',
                        willChange: 'transform'
                    }}
                />
            </div>

            {/* ── Layer 5: Subtle Grid ───────────────────────────────── */}
            <div className="absolute inset-0 z-25 pointer-events-none" style={{
                backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
                `,
                backgroundSize: '80px 80px',
                maskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 0%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 0%, transparent 100%)',
            }} />

            {/* ── Layer 6: Luxury Vignette ───────────────────────────── */}
            <div className="absolute inset-0 z-40 pointer-events-none"
                style={{ boxShadow: 'inset 0 0 200px rgba(10,21,38,0.85), inset 0 0 60px rgba(10,21,38,0.4)' }} />

            <div className="absolute top-0 right-0 w-[25vw] h-full bg-gradient-to-l from-blue-500/[0.03] to-transparent pointer-events-none z-35" />
            <div className="absolute top-0 left-0 w-[25vw] h-full bg-gradient-to-r from-teal-500/[0.03] to-transparent pointer-events-none z-35" />
            <div className="absolute bottom-0 left-0 right-0 h-[30vh] bg-gradient-to-t from-[#0a1526] to-transparent pointer-events-none z-35" />
        </div>
    )
}
