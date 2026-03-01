import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowRight, Calendar, Clock, BookOpen, Quote } from "lucide-react";
import { PrismaClient } from '@prisma/client'
import { Suspense } from "react";
import InsightsFilter from "./InsightsFilter";

const prisma = new PrismaClient()

export const dynamic = 'force-dynamic';

const getArticles = async () => {
    return await prisma.article.findMany({
        orderBy: { createdAt: 'desc' }
    })
}

export default async function InsightsPage() {
    const articles = await getArticles()

    return (
        <div className="min-h-screen pb-20 pt-8" style={{ background: '#F8F4EC', color: '#1A1A1A' }}>
            <div className="max-w-[1000px] mx-auto px-6">
                <header className="mb-12 border-b-2 border-[#1A1A1A] pb-8 pt-4">
                    <h1 className="mb-4 leading-[1.08] tracking-[-1px]" style={{ fontFamily: 'var(--font-playfair), serif', fontWeight: 900, fontSize: 'clamp(36px, 5vw, 56px)' }}>
                        Insights & Strategy
                    </h1>
                    <p style={{ fontFamily: 'var(--font-source-serif), serif', fontSize: '20px', fontWeight: 300, color: '#555', fontStyle: 'italic', maxWidth: '700px' }}>
                        Deep-dives into macroeconomic trends, financial markets, and data-driven corporate strategy.
                    </p>
                </header>

                <InsightsFilter articles={articles} />
            </div>
        </div>
    )
}
