'use client'

import { useState, useEffect } from 'react'

export default function Scene() {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { setMounted(true) }, [])
    if (!mounted) return null

    return (
        <div className="absolute inset-0 -z-10 overflow-hidden bg-[#fafbfc]">
            {/* Subtle Aurora Blobs */}
            <div className="absolute inset-0 filter blur-[80px] opacity-[0.7] pointer-events-none">
                {/* Slow sweeping orb 1 - Deep Blue */}
                <div style={{
                    position: 'absolute',
                    width: '100vw', height: '100vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,80,255,0.4) 0%, transparent 70%)',
                    top: '-40%', left: '-20%',
                    animation: 'auroraMove1 35s ease-in-out infinite alternate',
                }} />

                {/* Slow sweeping orb 2 - Indigo */}
                <div style={{
                    position: 'absolute',
                    width: '90vw', height: '90vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(30,64,175,0.3) 0%, transparent 70%)',
                    bottom: '-30%', right: '-15%',
                    animation: 'auroraMove2 40s ease-in-out infinite alternate-reverse',
                }} />

                {/* Accent orb 3 - Sky Blue */}
                <div style={{
                    position: 'absolute',
                    width: '70vw', height: '70vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(2,132,199,0.25) 0%, transparent 70%)',
                    top: '10%', right: '10%',
                    animation: 'auroraMove3 45s ease-in-out infinite alternate',
                }} />

                {/* Addition: Soft Purple/Violet for variety */}
                <div style={{
                    position: 'absolute',
                    width: '60vw', height: '60vw',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
                    bottom: '10%', left: '10%',
                    animation: 'auroraMove1 50s linear infinite alternate-reverse',
                }} />
            </div>

            {/* Grid Pattern Integration */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)
                `,
                backgroundSize: '100px 100px',
                maskImage: 'radial-gradient(circle at center, black 0%, transparent 95%)',
                WebkitMaskImage: 'radial-gradient(circle at center, black 0%, transparent 95%)',
                opacity: 0.6,
            }} />

            {/* Grain/Texture Overlay */}
            <div style={{
                position: 'absolute', inset: 0,
                opacity: 0.12,
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }} />

            {/* Bottom Surface Blend (Ensures typography remains the hero) */}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white via-white/20 to-transparent" />

            <style>{`
                @keyframes auroraMove1 {
                    0%   { transform: translate(0, 0) scale(1.1); }
                    50%  { transform: translate(10%, 15%) scale(1.2); }
                    100% { transform: translate(-5%, 8%) scale(1); }
                }
                @keyframes auroraMove2 {
                    0%   { transform: translate(0, 0) scale(1); }
                    50%  { transform: translate(-12%, -8%) scale(1.15); }
                    100% { transform: translate(8%, -12%) scale(1); }
                }
                @keyframes auroraMove3 {
                    0%   { transform: translate(0, 0) scale(1); }
                    50%  { transform: translate(-15%, 20%) scale(1.1); }
                    100% { transform: translate(12%, -10%) scale(1); }
                }
            `}</style>
        </div>
    )
}
