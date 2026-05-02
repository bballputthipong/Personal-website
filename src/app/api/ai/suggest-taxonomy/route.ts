import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'


export async function POST(req: NextRequest) {
    try {
        const { title, content } = await req.json()

        const apiKey = process.env.GEMINI_API_KEY
        if (!apiKey) {
            return NextResponse.json({ error: 'Gemini API key not configured. Add GEMINI_API_KEY to .env' }, { status: 500 })
        }

        // Fetch real categories from DB
        const dbCategories = await prisma.category.findMany({
            orderBy: { name: 'asc' }
        })

        const categoryNames = dbCategories.map(c => c.name)

        const prompt = `You are an editorial taxonomy classifier for a professional economics/finance portfolio and lifestyle magazine.
Given the article title and content, classify it into the most appropriate categories and suggest relevant tags.

AVAILABLE CATEGORIES: ${JSON.stringify(categoryNames)}

NOTE: "The Bookshelf" is for book reviews. "The Physical" is for sports/fitness. "The Studio" is for design/art. "The Culture" is for travel/culture. "Macroeconomics", "Strategy", etc., are for professional articles.

Article Title: ${title || '(no title)'}
Article Content (first 2000 chars): ${(content || '').substring(0, 2000)}

You MUST respond with ONLY a single JSON object, nothing else. No markdown, no code blocks, no explanation.
{"categories":["EXACT_CATEGORY_NAME"],"tags":["tag1","tag2","tag3"]}

Rules:
- Select 1-3 categories that best fit (use EXACT names from the list)
- Suggest 3-6 relevant tags as lowercase phrases (e.g., "business strategy", no # symbol)
- If content is too short, make best guess from title`

        // Try gemini-2.5-flash first, fallback to gemini-2.0-flash
        let res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.2,
                        maxOutputTokens: 2048
                    }
                })
            }
        )

        if (!res.ok) {
            // Fallback to gemini-2.0-flash
            res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            temperature: 0.2,
                            maxOutputTokens: 2048
                        }
                    })
                }
            )
        }

        if (!res.ok) {
            const errText = await res.text()
            console.error('Gemini API error:', errText)
            return NextResponse.json({ error: `Gemini API error (${res.status}): Check your API key` }, { status: 502 })
        }

        const data = await res.json()
        // Gemini 2.5 Flash may return thinking parts + text parts
        const parts = data.candidates?.[0]?.content?.parts || []
        let rawText = ''
        for (const part of parts) {
            if (part.text) {
                rawText += part.text
            }
        }

        if (!rawText.trim()) {
            console.error('AI returned empty text. Full response:', JSON.stringify(data).substring(0, 500))
            return NextResponse.json({ error: 'AI returned empty response' }, { status: 500 })
        }

        // Try multiple parsing strategies
        let parsed: any = null

        // Strategy 1: Direct JSON parse (responseMimeType should give clean JSON)
        try {
            parsed = JSON.parse(rawText.trim())
        } catch (e) {
            // Strategy 2: Extract JSON from markdown code blocks
            const codeBlockMatch = rawText.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
            if (codeBlockMatch) {
                try {
                    parsed = JSON.parse(codeBlockMatch[1].trim())
                } catch (e2) { /* continue */ }
            }

            // Strategy 3: Find first complete JSON object (non-greedy)
            if (!parsed) {
                const jsonMatch = rawText.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/)
                if (jsonMatch) {
                    try {
                        parsed = JSON.parse(jsonMatch[0])
                    } catch (e3) { /* continue */ }
                }
            }

            // Strategy 4: Greedy match
            if (!parsed) {
                const greedyMatch = rawText.match(/\{[\s\S]*\}/)
                if (greedyMatch) {
                    try {
                        parsed = JSON.parse(greedyMatch[0])
                    } catch (e4) { /* continue */ }
                }
            }
        }

        if (!parsed) {
            console.error('All parsing strategies failed. Raw text:', rawText.substring(0, 500))
            return NextResponse.json({ error: 'Could not parse AI response', raw: rawText.substring(0, 300) }, { status: 500 })
        }

        return NextResponse.json({
            categories: parsed.categories || [],
            tags: parsed.tags || [],
        })

    } catch (error: any) {
        console.error('AI suggest error:', error)
        return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 })
    }
}
