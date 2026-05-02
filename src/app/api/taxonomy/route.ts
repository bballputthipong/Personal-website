import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export const revalidate = 300 // Cache for 5 minutes

export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            include: {
                sections: {
                    select: { id: true, name: true }
                }
            },
            orderBy: { name: 'asc' }
        })

        return NextResponse.json(categories, {
            headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60' }
        })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch taxonomy' }, { status: 500 })
    }
}
