'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense, useState, useEffect } from 'react'
import Particles from './Particles'

export default function Scene() {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    return (
        <div className="absolute inset-0 -z-10 bg-slate-50">
            <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
                <ambientLight intensity={0.5} />
                <Suspense fallback={null}>
                    <Particles />
                </Suspense>
            </Canvas>
            {/* Gradient Overlay for blending */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-50/20 to-slate-50/80 pointer-events-none" />
        </div>
    )
}
