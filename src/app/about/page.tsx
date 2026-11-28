import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import AboutTimeline from './AboutTimeline'
import { EditorialImage } from '@/components/editorial/Editorial'
import { aboutProfileDefaults } from '@/lib/about-profile'
import { getCachedAboutProfile, getCachedHome, getCachedCareerEntries, getCachedAchievements } from '@/lib/dataCache'
import { homeDefaults } from '@/lib/home-content'

export const metadata = { title: 'About' }
export const revalidate = 300

const capabilities = [
  { category: 'Analysis & economics', items: ['DSGE modeling', 'Panel data regression', 'Time-series modeling', 'Hedonic pricing', 'Financial feasibility'] },
  { category: 'Strategy & business', items: ['Market gap analysis', 'B2B growth strategy', 'Financial projection', 'Content creation'] },
  { category: 'Tools', items: ['Adobe Photoshop', 'Illustrator', 'Google Workspace', 'Notion'] },
]

export default async function AboutPage() {
  const [career, achievements, profile, copy] = await Promise.all([
    getCachedCareerEntries().catch(() => []),
    getCachedAchievements().catch(() => []),
    getCachedAboutProfile().catch(() => aboutProfileDefaults),
    getCachedHome().catch(() => homeDefaults),
  ])
  const work = career.filter(({ type }) => type === 'work')
  const education = career.filter(({ type }) => type === 'education')

  return (
    <>
      <header className="page-heading about-heading">
        <div className="shell">
          <div className="about-heading-copy">
            <p className="kicker">About</p>
            <h1>Putthipong<br />Sakunyangyuncharoen</h1>
            <p className="heading-summary">{copy.aboutPageIntro}</p>
            <a href={profile.resume} className="button button-cyan" target="_blank" rel="noreferrer">
              Open résumé (PDF) <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="about-portrait">
            <EditorialImage src={profile.portrait} alt="Putthipong Sakunyangyuncharoen" sizes="(max-width: 700px) 230px, (max-width: 1100px) 28vw, 320px" priority />
          </div>
        </div>
      </header>
      <div className="shell profile-content">
        <section aria-labelledby="profile-heading" className="profile-sidebar">
          <div className="section-heading"><h2 id="profile-heading">Profile</h2></div>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          <h3>Capabilities</h3>
          <dl className="profile-capabilities">
            {capabilities.map(({ category, items }) => <div key={category}><dt>{category}</dt><dd>{items.join(' · ')}</dd></div>)}
          </dl>
        </section>
        <div className="profile-history">
          {work.length > 0 && <section aria-labelledby="experience-heading">
            <div className="section-heading"><h2 id="experience-heading">Work experience</h2></div>
            <AboutTimeline items={work} label="View highlights" />
          </section>}
          {education.length > 0 && <section aria-labelledby="education-heading">
            <div className="section-heading"><h2 id="education-heading">Education</h2></div>
            <AboutTimeline items={education} label="View study details" />
          </section>}
        </div>
        {achievements.length > 0 && <section className="profile-achievements" aria-labelledby="achievements-heading">
          <div className="section-heading"><h2 id="achievements-heading">Achievements</h2></div>
          <ul>
            {achievements.map((item) => (
              <li className="profile-record" key={item.id}>
                {item.year && <p className="profile-record-date">{item.year}</p>}
                <h3>{item.title}</h3>
                <div className="profile-description" dangerouslySetInnerHTML={{ __html: item.description }} />
                {item.content && <Link className="text-link profile-detail-link" href={`/about/${item.id}`}>
                  Read the full story <ArrowUpRight size={16} aria-hidden="true" />
                </Link>}
              </li>
            ))}
          </ul>
        </section>}
      </div>
    </>
  )
}
