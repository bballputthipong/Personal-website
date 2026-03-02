'use client'

import { useState, useEffect } from 'react'

export default function Scene() {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { setMounted(true) }, [])
    if (!mounted) return null

    return (
        <div className="absolute inset-0 -z-10 overflow-hidden bg-[#f8fafc]">
            {/* Main Background Glow */}
            <div className="absolute inset-0 bg-[#f8fafc]" />

            {/* Animated Fluid Orbs */}
            <div className="absolute inset-0 filter blur-[80px] opacity-40">
                {/* Moving Blob 1 */}
                <div style={{
                    position: 'absolute',
                    width: '80vw', height: '80vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,123,255,0.15) 0%, transparent 70%)',
                    top: '-20%', left: '-10%',
                    animation: 'moveOrb1 25s ease-in-out infinite alternate',
                }} />

                {/* Moving Blob 2 */}
                <div style={{
                    position: 'absolute',
                    width: '70vw', height: '70vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(30,64,175,0.12) 0%, transparent 70%)',
                    bottom: '-10%', right: '-10%',
                    animation: 'moveOrb2 30s ease-in-out infinite alternate-reverse',
                }} />

                {/* Moving Blob 3 (Accent) */}
                <div style={{
                    position: 'absolute',
                    width: '60vw', height: '60vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(2,132,199,0.1) 0%, transparent 70%)',
                    top: '20%', right: '20%',
                    animation: 'moveOrb3 35s ease-in-out infinite alternate',
                }} />
            </div>

            {/* Subtle Interactive-like Grid */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)
                `,
                backgroundSize: '80px 80px',
                maskImage: 'radial-gradient(circle at center, black 40%, transparent 90%)',
                WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 90%)',
            }} />

            {/* Grain Texture for that premium editorial feel */}
            <div style={{
                position: 'absolute', inset: 0,
                opacity: 0.2,
                pointerEvents: 'none',
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }} />

            {/* Bottom Surface Blend */}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white via-white/40 to-transparent" />

            <style>{`
                @keyframes moveOrb1 {
                    0%   { transform: translate(0, 0) scale(1); }
                    50%  { transform: translate(10%, 15%) scale(1.1); }
                    100% { transform: translate(-5%, 10%) scale(1); }
                }
                @keyframes moveOrb2 {
                    0%   { transform: translate(0, 0) scale(1.1); }
                    50%  { transform: translate(-15%, -10%) scale(1); }
                    100% { transform: translate(5%, -15%) scale(1.05); }
                }
                @keyframes moveOrb3 {
                    0%   { transform: translate(0, 0) scale(1); }
                    50%  { transform: translate(-20%, 20%) scale(1.2); }
                    100% { transform: translate(15%, -10%) scale(1); }
                }
            `}</style>
        </div>
    )
}
