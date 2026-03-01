import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Clearing old portfolios...')
    await prisma.portfolio.deleteMany()

    const realProjects = [
        {
            projectName: 'Chulalongkorn Case Discovery 2024: Lalamove B2B',
            category: 'Case Competition',
            problemStatement: 'Strategize the transition of Lalamove from a standard delivery app into a comprehensive B2B super app in Thailand, facing intense market competition.',
            methodology: 'Conducted deep market and competitor analysis. Developed a comprehensive financial projection and corporate restructuring plan for the B2B pipeline.',
            keyResults: 'Emerged as a Finalist among 300+ participating teams. Successfully pitched a structured financial and operational roadmap to industry judges.',
            pdfAttachmentUrl: null
        },
        {
            projectName: 'Decentralize Business Case Competition',
            category: 'Case Competition',
            problemStatement: 'Identify business plan opportunities for economic growth in suburban areas with limited existing infrastructure.',
            methodology: 'Performed market gap analysis and financial/social feasibility studies, including rigorous risk assessments and financial statement modeling.',
            keyResults: 'Advanced to the Top 30 Finalist teams, delivering compelling financial content and actionable strategic growth plans.',
            pdfAttachmentUrl: null
        },
        {
            projectName: 'VAT Increase Impact in Developing Nations (Thailand)',
            category: 'Economic Research',
            problemStatement: 'Assess the macroeconomic effects of raising VAT from 7% to 10% in Thailand, specifically concerning inequality and government spending capacity.',
            methodology: 'Employed a DSGE (Dynamic Stochastic General Equilibrium) model. Calibrated parameters via extensive literature review to estimate economic shifts.',
            keyResults: 'Concluded that while government spending capacity increases, targeted policies are required to offset inequality. Identified that the informal economy acts as a natural buffer, limiting consumer price hikes to 1-2%.',
            pdfAttachmentUrl: null
        },
        {
            projectName: 'Non-Tariff Measures (NTMs) on Thai Rice Exports',
            category: 'Economic Research',
            problemStatement: 'Evaluate how international Non-Tariff Measures uniquely affect the export volume and competitiveness of Thai rice.',
            methodology: 'Utilized Panel Data Regression models across multiple trade partners and years to isolate the impact of specific NTM classifications.',
            keyResults: 'Demonstrated that Thai rice quality neutralizes most NTM impacts compared to competitors (Vietnam, China). Identified specific NTM types that uniquely affect export logistics.',
            pdfAttachmentUrl: '/NTMs research progress report.pdf'
        },
        {
            projectName: 'Sustainability Certifications on Phuket Hotel Prices',
            category: 'Data Analytics',
            problemStatement: 'Determine if acquiring government vs. private sustainability certifications translates to measurable pricing power for hotels in Phuket.',
            methodology: 'Applied a Hedonic Pricing Regression model to control for room characteristics, locations, and hotel star ratings.',
            keyResults: 'Found that recognized private international certifications grant significant pricing power, whereas local government certifications show negligible premium impact unless the hotel is already unbranded.',
            pdfAttachmentUrl: null
        },
        {
            projectName: 'SET Index Macroeconomic Forecasting',
            category: 'Financial Modeling',
            problemStatement: 'Identify the core macroeconomic drivers influencing the volatility and valuation of the SET (Stock Exchange of Thailand) Index.',
            methodology: 'Built Auto-regression (Time Series) models using historical data on interest rate differentials, exchange rates, and capital flows.',
            keyResults: 'Proved the SET Index is highly vulnerable to international interest rate spreads and capital flight, exhibiting higher fragility during crises than developed markets.',
            pdfAttachmentUrl: '/Analysis Of Economic Factors Affecting SET Index.pdf'
        }
    ]

    for (const project of realProjects) {
        await prisma.portfolio.create({
            data: project
        })
        console.log(`Inserted Portfolio: ${project.projectName}`)
    }

    console.log('Real data injection complete!')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
