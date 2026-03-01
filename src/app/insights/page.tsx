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

    // Group by category (optional for advanced UI, sticking to a list for now)
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-12">
                <h1 className="text-4xl font-serif font-bold text-white mb-4">Insights & Strategy</h1>
                <p className="text-xl text-slate-300 font-light max-w-3xl">
                    Deep-dives into macroeconomic trends, financial markets, and data-driven corporate strategy.
                </p>
            </div>

            {/* Interactive Category Filter Component */}
            <InsightsFilter articles={articles} />
        </div>
    )
}
