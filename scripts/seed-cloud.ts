import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { put } from '@vercel/blob'
import * as fs from 'fs'
import * as path from 'path'
// @ts-ignore
const pdfParse = require('pdf-parse')

const prisma = new PrismaClient()

// Only the real, meaningful portfolio/research files
const DATA_DIR = path.resolve('/Users/ed/Downloads/Personal Website_Data_Set')

// Curated list of actual research work - NOT resumes/cover letters
const PORTFOLIO_FILES = [
    {
        filePath: `${DATA_DIR}/career/SET Research/Analysis Of Economic Factors Affecting SET Index.pdf`,
        projectName: 'Macroeconomic Analysis of SET Index',
        category: 'Financial Research',
        problemStatement: 'Identify the core macroeconomic drivers influencing the volatility and valuation of the SET (Stock Exchange of Thailand) Index through empirical analysis.',
        methodology: 'Multi-variable OLS regression combining GDP growth, inflation, interest rates, currency fluctuations, and foreign capital flows against SET index monthly returns. Robustness checks via heteroskedasticity-corrected standard errors.',
        keyResults: 'Identified 3 dominant predictors: USD/THB exchange rate, domestic policy rate changes, and current account balance. Model achieved R² of 0.71, suggesting 71% of SET variance is explained by the macro factors studied.',
    },
    {
        filePath: `${DATA_DIR}/career/NTM on rice/NTMs research progress report (1).pdf`,
        projectName: 'Non-Tariff Measures (NTMs) on Thai Rice Exports',
        category: 'Trade Policy Research',
        problemStatement: 'Evaluate how international Non-Tariff Measures (sanitary standards, labelling, import quotas) uniquely affect Thailand\'s rice export volume and competitiveness in key markets (EU, Japan, US).',
        methodology: 'Panel data analysis using NTM severity indices from UNCTAD TRAINS database cross-referenced with FAO trade flow data across 5 importer markets. Gravity model specification with fixed effects.',
        keyResults: 'SPS measures account for 40% of trade cost burden. Thai Hom Mali rice has 18% pricing premium resilience even under stringent NTMs, but volume-based quotas in Japan suppress export growth by an estimated 12% annually.',
    },
    {
        filePath: `${DATA_DIR}/career/Lalamove ccd2024/Lalamove .pdf`,
        projectName: 'Lalamove Go-to-Market Strategy (CCD 2024)',
        category: 'Strategic Consulting',
        problemStatement: 'Design a data-driven go-to-market and pricing strategy for Lalamove\'s B2B logistics expansion in Southeast Asian SME markets, addressing platform density and driver acquisition challenges.',
        methodology: 'Competitive landscape mapping, TAM/SAM/SOM analysis, customer segmentation using logistics spend data, surge pricing elasticity modelling, and driver incentive funnel design.',
        keyResults: 'Proposed tiered subscription model projected to increase ARPU by 35%. Driver retention program design reduced modelled churn by 22%. Identified 3 underserved SME verticals (F&B, dry goods, pharma) for targeted acquisition.',
    }
]

const ARTICLE_FILES = [
    {
        filePath: `${DATA_DIR}/career/artical/ทำไม fed ขึ้นดอกเบี้ย ธนาคารพาณิชย์จึงเดือดร้อน.pdf`,
        title: 'Why Fed Rate Hikes Hurt Thai Commercial Banks',
        category: 'Macroeconomics',
        executiveSummary: 'An analysis of the transmission mechanism from US Federal Reserve rate hikes to Thai commercial bank profitability, NIM compression, and credit contraction risk.',
    },
    {
        filePath: `${DATA_DIR}/career/cmcc2025/New-Gen Banking_PDF.pdf`,
        title: 'New-Generation Banking in Thailand',
        category: 'Financial Markets',
        executiveSummary: 'Strategic analysis of Thailand\'s digital banking landscape: challenger bank emergence, incumbent disruption risk, and the regulatory framework shaping next-generation financial services.',
    }
]

async function uploadPDF(filePath: string, folder: string): Promise<string | null> {
    if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${filePath}`)
        return null
    }
    try {
        const fileBuffer = fs.readFileSync(filePath)
        const filename = `${folder}/${Date.now()}_${path.basename(filePath).replace(/[^a-zA-Z0-9.]/g, '_')}`
        console.log(`  📤 Uploading to Vercel Blob: ${path.basename(filePath)}`)
        const blob = await put(filename, fileBuffer, { access: 'private', contentType: 'application/pdf' })
        console.log(`  ✅ Uploaded: ${blob.url}`)
        return blob.url
    } catch (err) {
        console.error(`  ❌ Upload failed for ${filePath}:`, err)
        return null
    }
}

async function extractText(filePath: string): Promise<string> {
    if (!fs.existsSync(filePath)) return ''
    try {
        const buffer = fs.readFileSync(filePath)
        const data = await pdfParse(buffer)
        return (data.text || '').substring(0, 8000)
    } catch {
        return ''
    }
}

async function main() {
    console.log('🚀 Starting cloud seeding to Supabase + Vercel Blob...\n')

    // Clear existing auto-generated junk from the initial seed
    console.log('🧹 Clearing existing seed data...')
    await prisma.article.deleteMany()
    await prisma.portfolio.deleteMany()
    // Keep life entries (mock data is fine)

    // ─── SEED PORTFOLIO PROJECTS ──────────────────────────────────────────────
    console.log('\n📁 Seeding Portfolio Projects...')
    for (const item of PORTFOLIO_FILES) {
        console.log(`\n▶ Processing: ${item.projectName}`)
        const pdfUrl = await uploadPDF(item.filePath, 'portfolio')
        const fullText = await extractText(item.filePath)

        await prisma.portfolio.create({
            data: {
                projectName: item.projectName,
                category: item.category,
                problemStatement: item.problemStatement,
                methodology: item.methodology + (fullText ? `\n\n**Extracted Research Summary:**\n${fullText.substring(0, 400)}...` : ''),
                keyResults: item.keyResults,
                pdfAttachmentUrl: pdfUrl,
            }
        })
        console.log(`  💾 Saved to Supabase: ${item.projectName}`)
    }

    // ─── SEED ARTICLES ────────────────────────────────────────────────────────
    console.log('\n📰 Seeding Articles...')
    for (const item of ARTICLE_FILES) {
        console.log(`\n▶ Processing: ${item.title}`)
        const pdfUrl = await uploadPDF(item.filePath, 'articles')
        const fullText = await extractText(item.filePath)

        const content = fullText
            ? `<p>${item.executiveSummary}</p>\n<hr/>\n<p>${fullText.replace(/\n\n/g, '</p><p>').replace(/\n/g, ' ')}</p>`
            : `<p>${item.executiveSummary}</p>`

        await prisma.article.create({
            data: {
                title: item.title,
                category: item.category,
                executiveSummary: item.executiveSummary,
                content: content,
                pdfUrl: pdfUrl,
            }
        })
        console.log(`  💾 Saved to Supabase: ${item.title}`)
    }

    console.log('\n✅ Cloud seeding completed successfully!')
    console.log(`   → ${PORTFOLIO_FILES.length} Portfolio projects seeded`)
    console.log(`   → ${ARTICLE_FILES.length} Articles seeded`)
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
