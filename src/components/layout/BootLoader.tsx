'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const statuses = [
    "Establishing secure connection...",
    "Synchronizing semantic layers...",
    "Compiling quantitative models...",
    "Retrieving visual assets...",
    "Finalizing structural integrity...",
]

export default function BootLoader() {
    const [isLoading, setIsLoading] = useState(true)
    const [progress, setProgress] = useState(0)
    const [statusIndex, setStatusIndex] = useState(0)

    useEffect(() => {
        // Prevent scrolling while loading
        if (isLoading) document.body.style.overflow = 'hidden'
        else document.body.style.overflow = 'unset'

        const timer = setInterval(() => {
            setProgress((prev) => {
                const increment = prev > 85 ? Math.random() * 2 : Math.random() * 15;
                const next = prev + increment;
                if (next >= 100) {
                    clearInterval(timer);
                    setTimeout(() => setIsLoading(false), 400); // 400ms pause at 100%
                    return 100;
                }
                return next;
            });
        }, 150);

        return () => {
            clearInterval(timer);
            document.body.style.overflow = 'unset';
        }
    }, [isLoading]);

    useEffect(() => {
        const idx = Math.min(Math.floor((progress / 100) * statuses.length), statuses.length - 1);
        setStatusIndex(idx);
    }, [progress]);

    if (!isLoading) return null;

    return (
        <AnimatePresence>
            <motion.div
                className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040b16] text-white"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="relative flex items-center justify-center w-32 h-32 mb-12">
                    {/* Outer glowing pulsed ring */}
                    <motion.div
                        className="absolute inset-0 rounded-full border border-[#007bff]/20"
                        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.8, 0.3] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    />

                    {/* Inner spinner ring A */}
                    <motion.div
                        className="absolute inset-0 rounded-full border-t-2 border-l-2 border-[#007bff]"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />

                    {/* Inner spinner ring B (reverse) */}
                    <motion.div
                        className="absolute inset-4 rounded-full border-b-2 border-r-2 border-[#b026ff]"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    />

                    {/* Percentage Display */}
                    <div className="absolute inset-0 flex items-center justify-center font-mono">
                        <div className="flex items-baseline">
                            <span className="text-3xl font-bold tracking-tighter shadow-blue-500 text-transparent bg-clip-text bg-gradient-to-r from-[#007bff] to-[#b026ff]">
                                {Math.floor(progress)}
                            </span>
                            <span className="text-sm text-[#007bff] ml-1">%</span>
                        </div>
                    </div>
                </div>

                {/* Status Text Area */}
                <div className="h-6 overflow-hidden flex items-center justify-center" style={{ fontFamily: 'var(--font-ibm-thai)' }}>
                    <motion.span
                        key={statusIndex}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.4 }}
                        className="text-xs tracking-[0.2em] uppercase text-slate-400 font-semibold text-center px-4"
                    >
                        {statuses[statusIndex]}
                    </motion.span>
                </div>

                {/* Subtle progress bar line at the bottom */}
                <div className="w-64 h-[2px] bg-slate-800/50 mt-8 relative overflow-hidden rounded-full">
                    <motion.div
                        className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#007bff] to-[#b026ff]"
                        initial={{ width: "0%" }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
