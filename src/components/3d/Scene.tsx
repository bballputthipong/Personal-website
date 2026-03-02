'use client'

import { useState, useEffect } from 'react'

export default function Scene() {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { setMounted(true) }, [])
    if (!mounted) return null

    return (
        <div className="absolute inset-0 -z-10 overflow-hidden bg-[#f8fafc]">
            {/* Vivid Aurora Blobs */}
            <div className="absolute inset-0 filter blur-[70px] opacity-[0.8] pointer-events-none">
                {/* Dynamic Orb 1 - Azure/Blue */}
                <div style={{
                    position: 'absolute',
                    width: '120vw', height: '120vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,102,255,0.45) 0%, transparent 65%)',
                    top: '-45%', left: '-30%',
                    animation: 'vividMove1 18s ease-in-out infinite alternate',
                }} />

                {/* Dynamic Orb 2 - Deep Indigo */}
                <div style={{
                    position: 'absolute',
                    width: '110vw', height: '110vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(30,64,175,0.35) 0%, transparent 65%)',
                    bottom: '-40%', right: '-25%',
                    animation: 'vividMove2 22s ease-in-out infinite alternate-reverse',
                }} />

                {/* Dynamic Orb 3 - Vibrant Sky Blue */}
                <div style={{
                    position: 'absolute',
                    width: '90vw', height: '90vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(2,132,199,0.3) 0%, transparent 65%)',
                    top: '5%', right: '5%',
                    animation: 'vividMove3 25s ease-in-out infinite alternate',
                }} />

                {/* Dynamic Orb 4 - Violet/Electric Purple Accent */}
                <div style={{
                    position: 'absolute',
                    width: '75vw', height: '75vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 65%)',
                    bottom: '15%', left: '15%',
                    animation: 'vividMove4 30s linear infinite',
                }} />
            </div>

            {/* Grid Pattern Integration */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(15,23,42,0.05) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(15,23,42,0.05) 1px, transparent 1px)
                `,
                backgroundSize: '120px 120px',
                maskImage: 'radial-gradient(circle at center, black 0%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(circle at center, black 0%, transparent 100%)',
                opacity: 0.7,
            }} />

            {/* High Definition Grain texture */}
            <div style={{
                position: 'absolute', inset: 0,
                opacity: 0.18,
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }} />

            {/* Surface Blend Fade */}
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-white via-white/40 to-transparent" />

            <style>{`
                @keyframes vividMove1 {
                    0%   { transform: translate(0, 0) scale(1); }
                    50%  { transform: translate(15%, 20%) scale(1.2); }
                    100% { transform: translate(-10%, 15%) scale(1.05); }
                }
                @keyframes vividMove2 {
                    0%   { transform: translate(0, 0) scale(1.1); }
                    50%  { transform: translate(-20%, -15%) scale(0.9); }
                    100% { transform: translate(12%, -25%) scale(1.15); }
                }
                @keyframes vividMove3 {
                    0%   { transform: translate(0, 0) scale(1); }
                    50%  { transform: translate(-25%, 25%) scale(1.3); }
                    100% { transform: translate(20%, -15%) scale(1); }
                }
                @keyframes vividMove4 {
                    0%   { transform: rotate(0deg) translate(80px) rotate(0deg); }
                    100% { transform: rotate(360deg) translate(80px) rotate(-360deg); }
                }
            `}</style>
        </div>
    )
}
