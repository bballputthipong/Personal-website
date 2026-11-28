import { PageHeading } from '@/components/editorial/Editorial'
import { getCachedHome } from '@/lib/dataCache'
import { homeDefaults } from '@/lib/home-content'
import { ContactForm } from './ContactForm'

export const metadata = { title: 'Contact' }
export const revalidate = 60

export default async function ContactPage() {
  const copy = await getCachedHome().catch(() => homeDefaults)
  return <>
    <PageHeading label="Contact" title={copy.contactPageTitle} summary={copy.contactPageIntro} />
    <ContactForm />
  </>
}
