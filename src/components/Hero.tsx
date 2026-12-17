import { profile, stats } from '@/data/site'
import { asset } from '@/lib/assets'
import { ArrowDownIcon, AwardIcon, MailIcon } from './Icons'

export function Hero() {
  return (
    <>
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="hero__badge">
              <span className="status-dot" aria-hidden="true" />
              {profile.availability}
            </p>

            <h1 id="hero-title" className="hero__title">
              {profile.headline.lead}{' '}
              <span className="hero__underline">{profile.headline.accent}</span>
            </h1>

            <p className="hero__lead">{profile.intro}</p>

            <div className="hero__actions">
              <a className="btn btn--primary" href="#work">
                View my work
                <ArrowDownIcon />
              </a>
              <a className="btn btn--ghost" href="#contact">
                Get in touch
                <MailIcon />
              </a>
            </div>
          </div>

          <figure className="hero__media">
            <div className="hero__photo-frame">
              <img
                className="hero__photo"
                src={asset(profile.photo)}
                alt={profile.photoAlt}
                width={900}
                height={1125}
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <figcaption className="hero__award">
              <span className="hero__award-icon" aria-hidden="true">
                <AwardIcon />
              </span>
              <span className="hero__award-text">
                <strong>First place · NASA Space Apps 2026</strong>
                <span>Warangal local event · ATLAS Earth</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="stats" aria-label="Key numbers">
        <div className="container">
          <ul className="stats__grid">
            {stats.map((stat) => (
              <li className="stats__item" key={stat.label}>
                <span className="stats__value">{stat.value}</span>
                <span className="stats__label">{stat.label}</span>
                <span className="stats__detail">{stat.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
