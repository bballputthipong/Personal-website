import LifeSkeleton from '@/components/life/LifeSkeleton'
import { homeDefaults } from '@/lib/home-content'

export default function LifeLoading() {
  return <section className="life-shell" aria-busy="true">
    <header className="life-header"><h1>{homeDefaults.lifePageTitle}</h1><p>{homeDefaults.lifePageIntro}</p></header>
    <div className="life-skeleton-filters" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index} />)}</div>
    <LifeSkeleton />
  </section>
}
