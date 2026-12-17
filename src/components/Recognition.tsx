import { alsoNoted, award, journey } from '@/data/site'
import { asset } from '@/lib/assets'
import { ArrowUpRightIcon } from './Icons'

export function Recognition() {
  return (
    <section
      id="recognition"
      className="section section--dark recognition"
      aria-labelledby="recognition-title"
    >
      <div className="container">
        <div className="recognition__grid">
          <figure className="recognition__cert">
            <a
              className="recognition__frame"
              href={asset(award.certificate)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${award.certificateAlt} Open the full-size certificate (opens in a new tab).`}
            >
              <img
                src={asset(award.certificateSmall)}
                srcSet={`${asset(award.certificateSmall)} 800w, ${asset(award.certificate)} 1600w`}
                sizes="(min-width: 980px) 480px, 92vw"
                alt=""
                width={800}
                height={450}
                loading="lazy"
                decoding="async"
              />
              <span className="recognition__zoom" aria-hidden="true">
                View full size
                <ArrowUpRightIcon />
              </span>
            </a>
            <figcaption className="recognition__caption">
              First-place certificate · NASA Space Apps Challenge 2026, Warangal
            </figcaption>
          </figure>

          <div className="recognition__copy">
            <header className="section-head section-head--compact">
              <p className="section-head__kicker">04 · Recognition</p>
              <h2 id="recognition-title" className="section-head__title">
                {award.title}
              </h2>
              <p className="section-head__text">{award.body}</p>
            </header>

            <dl className="recognition__meta">
              <div>
                <dt>Event</dt>
                <dd>{award.event}</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{award.date}</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>{award.team}</dd>
              </div>
              <div>
                <dt>Project</dt>
                <dd>{award.project}</dd>
              </div>
            </dl>

            <div className="recognition__actions">
              <a
                className="btn btn--light"
                href={award.live}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open ATLAS Earth
                <span className="sr-only"> (opens in a new tab)</span>
                <ArrowUpRightIcon />
              </a>
              <a
                className="btn btn--outline-light"
                href={award.repo}
                target="_blank"
                rel="noopener noreferrer"
              >
                View code
                <span className="sr-only"> (opens in a new tab)</span>
                <ArrowUpRightIcon />
              </a>
            </div>
          </div>
        </div>

        <div className="journey">
          <div className="subhead subhead--dark">
            <h3 className="subhead__title">The road so far</h3>
            <p className="subhead__text">A short timeline of study, teams and things shipped.</p>
          </div>

          <ol className="journey__list">
            {journey.map((entry) => (
              <li className="journey__item" key={`${entry.period}-${entry.title}`}>
                <span className="journey__period">{entry.period}</span>
                <h4 className="journey__title">{entry.title}</h4>
                <p className="journey__detail">{entry.detail}</p>
              </li>
            ))}
          </ol>

          <p className="recognition__also">
            <span>Also noted</span> {alsoNoted}
          </p>
        </div>
      </div>
    </section>
  )
}
