'use client'

import { useState, useEffect, useRef } from 'react'

export default function Scene() {
    const [mounted, setMounted] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    return (
        <div ref={containerRef} className="absolute inset-0 -z-10 overflow-hidden bg-[#f0f4f8]">
            {/* Base Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#f0f4f8] via-[#e2e8f0] to-[#f8fafc]" />

            {/* Dynamic Mesh Orbs */}
            <div className="absolute inset-0 filter blur-[100px] opacity-60">
                {/* Large Primary Orb */}
                <div style={{
                    position: 'absolute',
                    width: '100vw', height: '100vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,123,255,0.2) 0%, transparent 60%)',
                    top: '-30%', left: '-10%',
                    animation: 'floatOrb 20s ease-in-out infinite alternate',
                }} />

                {/* Secondary Deeper Blue Orb */}
                <div style={{
                    position: 'absolute',
                    width: '80vw', height: '80vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(30,64,175,0.15) 0%, transparent 65%)',
                    bottom: '-20%', right: '-10%',
                    animation: 'floatOrbClockwise 25s linear infinite',
                }} />

                {/* Subtle Accent Orb */}
                <div style={{
                    position: 'absolute',
                    width: '60vw', height: '60vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(2,132,199,0.1) 0%, transparent 70%)',
                    top: '20%', right: '10%',
                    animation: 'floatOrbCounter 30s linear infinite',
                }} />
            </div>

            {/* Grid Pattern with subtle parallax-ish feel */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px)
                `,
                backgroundSize: '64px 64px',
                maskImage: 'radial-gradient(circle at 50% 50%, black 20%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 20%, transparent 100%)',
                opacity: 0.5,
            }} />

            {/* Animated Light Sweep */}
            <div style={{
                position: 'absolute',
                top: 0, left: '-100%',
                width: '200%', height: '100%',
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',
                transform: 'skewX(-20deg)',
                animation: 'sweep 12s ease-in-out infinite',
            }} />

            {/* Grain/Noise Overlay for depth */}
            <div style={{
                position: 'absolute', inset: 0,
                opacity: 0.15,
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }} />

            {/* Content Masking Fade */}
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-white via-white/80 to-transparent z-10" />

            <style>{`
                @keyframes floatOrb {
                    from { transform: translate(0, 0) scale(1); }
                    to   { transform: translate(5%, 10%) scale(1.15); }
                }
                @keyframes floatOrbClockwise {
                    0%   { transform: rotate(0deg) translate(50px) rotate(0deg); }
                    100% { transform: rotate(360deg) translate(50px) rotate(-360deg); }
                }
                @keyframes floatOrbCounter {
                    0%   { transform: rotate(360deg) translate(80px) rotate(-360deg); }
                    100% { transform: rotate(0deg) translate(80px) rotate(0deg); }
                }
                @keyframes sweep {
                    0%   { left: -150%; }
                    50%  { left: 100%; }
                    100% { left: 100%; }
                }
            `}</style>
        </div>
    )
}
