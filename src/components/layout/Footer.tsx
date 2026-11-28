import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell front-footer">
        <Link href="/" className="brand"><span className="brand-mark" aria-hidden="true">P<span>.</span></span><span>Putthipong S.</span></Link>
        <nav aria-label="Footer navigation" className="front-footer-nav">
          <div><p>Explore</p><Link href="/">Home</Link><Link href="/about">About</Link><Link href="/about#experience-heading">Experience</Link></div>
          <div><p>Discover</p><Link href="/portfolio">Projects & Research</Link><Link href="/insights">Insights</Link><Link href="/life">Personal Life</Link></div>
          <div><p>Connect</p><Link href="/contact">Contact</Link><a href="https://www.linkedin.com/in/putthipong-sakunyangyuncheroen-4464b6223/">LinkedIn</a><a href="https://github.com/bballputthipong">GitHub</a></div>
        </nav>
        <div className="front-footer-end"><small>© {new Date().getFullYear()} Putthipong Sakunyangyuncharoen{process.env.LOCAL_PREVIEW === '1' && <span className="preview-note">Local CMS preview</span>}</small><Link href="/admin" prefetch={false}>Admin</Link></div>
      </div>
    </footer>
  )
}
