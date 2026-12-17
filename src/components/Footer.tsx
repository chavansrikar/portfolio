import { navLinks, profile } from '@/data/site'
import { ArrowUpIcon } from './Icons'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <a className="brand" href="#top" aria-label="Chavan Srikar — back to top">
            <span className="brand__mark" aria-hidden="true">
              CS
            </span>
            <span className="brand__name">Chavan Srikar</span>
          </a>
          <p className="site-footer__tagline">
            Software developer &amp; AI engineer in Bhongir, Telangana. Turning real problems into
            simple, working software.
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer navigation">
          <ul>
            {navLinks.map((link) => (
              <li key={link.id}>
                <a href={`#${link.id}`}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__meta">
          <p className="site-footer__copy">
            © {year} {profile.name}. Built by hand in Bhongir.
          </p>
          <a className="site-footer__top" href="#top">
            Back to top
            <ArrowUpIcon />
          </a>
        </div>
      </div>
    </footer>
  )
}
