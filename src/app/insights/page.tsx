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
        <div className="min-h-screen pb-20 pt-8 bg-white text-black">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <header className="mb-12 border-b-2 border-slate-200 pb-8 pt-4">
                    <h1 className="mb-4 text-4xl md:text-5xl font-serif font-bold text-[#111111] tracking-tight">
                        Articles
                    </h1>
                    <p className="text-xl font-sans font-light text-slate-600 max-w-3xl">
                        Deep-dives into macroeconomic trends, financial markets, and data-driven corporate strategy.
                    </p>
                </header>

                <InsightsFilter articles={articles} />
            </div>
        </div>
    )
}
