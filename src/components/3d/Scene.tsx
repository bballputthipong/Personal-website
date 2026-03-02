'use client'

import { useState, useEffect } from 'react'

export default function Scene() {
    const [mounted, setMounted] = useState(false)
    useEffect(() => { setMounted(true) }, [])
    if (!mounted) return null

    return (
        <div className="absolute inset-0 -z-10 overflow-hidden bg-[#f5f6f8]">
            {/* Slow-shifting radial gradient blobs */}
            <div className="absolute inset-0" style={{
                background: 'radial-gradient(ellipse 80% 60% at 20% 30%, rgba(0,80,143,0.07) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 80% 70%, rgba(5,28,44,0.05) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 50% 50%, rgba(30,64,175,0.04) 0%, transparent 60%)',
            }} />

            {/* Animated gradient orb 1 */}
            <div style={{
                position: 'absolute',
                width: '600px', height: '600px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0,80,143,0.08) 0%, transparent 70%)',
                top: '-10%', left: '-5%',
                animation: 'floatA 18s ease-in-out infinite',
            }} />

            {/* Animated gradient orb 2 */}
            <div style={{
                position: 'absolute',
                width: '500px', height: '500px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(30,64,175,0.07) 0%, transparent 70%)',
                bottom: '5%', right: '-5%',
                animation: 'floatB 22s ease-in-out infinite',
            }} />

            {/* Animated gradient orb 3 */}
            <div style={{
                position: 'absolute',
                width: '400px', height: '400px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0,123,255,0.05) 0%, transparent 70%)',
                top: '40%', left: '55%',
                animation: 'floatC 26s ease-in-out infinite',
            }} />

            {/* Subtle grid lines */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(5,28,44,0.035) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(5,28,44,0.035) 1px, transparent 1px)
                `,
                backgroundSize: '72px 72px',
                maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)',
            }} />

            {/* Bottom fade to white */}
            <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: '35%',
                background: 'linear-gradient(to bottom, transparent, #f5f6f8)',
            }} />

            <style>{`
                @keyframes floatA {
                    0%,100% { transform: translate(0,0) scale(1); }
                    33%     { transform: translate(60px,-40px) scale(1.08); }
                    66%     { transform: translate(-30px,50px) scale(0.95); }
                }
                @keyframes floatB {
                    0%,100% { transform: translate(0,0) scale(1); }
                    40%     { transform: translate(-50px,30px) scale(1.1); }
                    70%     { transform: translate(40px,-60px) scale(0.92); }
                }
                @keyframes floatC {
                    0%,100% { transform: translate(0,0) scale(1); }
                    50%     { transform: translate(-70px,-40px) scale(1.12); }
                }
            `}</style>
        </div>
    )
}
