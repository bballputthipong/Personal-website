import type { Metadata } from 'next'
import Navigation from '@/components/layout/Navigation'
import Footer from '@/components/layout/Footer'
import SiteMotion from '@/components/layout/SiteMotion'
import { getCachedTaxonomy } from '@/lib/dataCache'
import { insightSectors } from '@/lib/editorial-taxonomy'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Putthipong S. | Strategy, product & technology', template: '%s | Putthipong S.' },
  description: 'Independent writing, research and applied work in strategy, product and technology by Putthipong Sakunyangyuncharoen.',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const taxonomy = await getCachedTaxonomy().catch(() => [])
  const sectors = insightSectors(taxonomy).map(({ name, sections }) => ({ name, sections: sections.map(({ name }) => ({ name })) }))
  return (
    <html lang="en" data-scroll-behavior="smooth" className={process.env.LOCAL_PREVIEW === '1' ? 'local-preview' : undefined}>
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Navigation sectors={sectors} />
        <main id="main-content"><SiteMotion />{children}</main>
        <Footer />
      </body>
    </html>
  )
}
