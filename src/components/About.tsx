import { facts, principles, profile, toolbox } from '@/data/site'
import { ArrowUpRightIcon } from './Icons'

export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="container">
        <header className="section-head">
          <p className="section-head__kicker">03 · About</p>
          <h2 id="about-title" className="section-head__title">
            A builder who likes simple answers.
          </h2>
        </header>

        <div className="about__grid">
          <div className="about__story">
            <p className="about__lead">
              I&apos;m Chavan Srikar, a software developer and AI engineer from Bhongir, Telangana.
            </p>
            <p>
              I build websites, online tools and AI features for small businesses, clinics and
              teams, and run my studio, AIML Dashers.
            </p>

            <div className="about__links">
              <a
                className="about__link"
                href={profile.links.studio}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="about__link-label">Studio</span>
                <span className="about__link-value">
                  aimldashers.design
                  <ArrowUpRightIcon />
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                className="about__link"
                href={profile.links.tools}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="about__link-label">For builders</span>
                <span className="about__link-value">
                  Tools For Hackathon
                  <ArrowUpRightIcon />
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>

          <aside className="about__side" aria-label="Quick facts">
            <dl className="facts">
              {facts.map((fact) => (
                <div className="facts__row" key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <div className="about__block">
          <div className="subhead">
            <h3 className="subhead__title">How I work</h3>
          </div>
          <ol className="principles">
            {principles.map((principle) => (
              <li className="principle" key={principle.number}>
                <span className="principle__num" aria-hidden="true">
                  {principle.number}
                </span>
                <h4 className="principle__title">{principle.title}</h4>
                <p className="principle__text">{principle.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="about__block">
          <div className="subhead">
            <h3 className="subhead__title">Tools I use</h3>
          </div>
          <div className="toolbox">
            {toolbox.map((group) => (
              <div className="toolbox__group" key={group.label}>
                <h4 className="toolbox__label">{group.label}</h4>
                <ul className="toolbox__items">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
