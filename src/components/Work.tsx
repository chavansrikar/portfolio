import { moreProjects, profile, projects } from '@/data/site'
import { ArrowUpRightIcon } from './Icons'
import { ProjectVisual } from './ProjectVisual'

export function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="container">
        <header className="section-head">
          <p className="section-head__kicker">02 · Selected work</p>
          <h2 id="work-title" className="section-head__title">
            Projects people can actually use.
          </h2>
          <p className="section-head__text">
            Four recent builds — each one live, each one made to solve a clear problem. Every link
            opens the real thing.
          </p>
        </header>

        <div className="projects">
          {projects.map((project, index) => {
            const titleId = `project-${project.slug}-title`
            return (
              <article
                className={`project${index % 2 === 1 ? ' project--flip' : ''}`}
                key={project.slug}
                aria-labelledby={titleId}
              >
                <div className="project__copy">
                  <p className="project__meta">
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                  </p>
                  <h3 id={titleId} className="project__title">
                    {project.title}
                  </h3>
                  <p className="project__lead">{project.lead}</p>
                  <p className="project__body">{project.body}</p>

                  <p className="project__result">
                    <span className="project__result-mark" aria-hidden="true">
                      ★
                    </span>
                    <span>{project.result}</span>
                  </p>

                  <ul
                    className="project__stack"
                    aria-label={`Built with ${project.tags.join(', ')}`}
                  >
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>

                  <div className="project__actions">
                    <a
                      className="btn btn--primary btn--small"
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {project.liveLabel}
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ArrowUpRightIcon />
                    </a>
                    {project.repo && (
                      <a
                        className="btn btn--ghost btn--small"
                        href={project.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View code
                        <span className="sr-only"> (opens in a new tab)</span>
                        <ArrowUpRightIcon />
                      </a>
                    )}
                  </div>
                </div>

                <div className="project__visual">
                  <ProjectVisual kind={project.visual} label={project.visualLabel} />
                </div>
              </article>
            )
          })}
        </div>

        <div className="more">
          <div className="more__head">
            <h3 className="more__title">More projects</h3>
            <a
              className="more__all"
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              See all projects on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
              <ArrowUpRightIcon />
            </a>
          </div>

          <ul className="more__list">
            {moreProjects.map((project) => (
              <li key={project.name}>
                <a
                  className="more__row"
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="more__top">
                    <span className="more__name">{project.name}</span>
                    <span className="more__meta">{project.meta}</span>
                  </span>
                  <span className="more__plain">{project.plain}</span>
                  <span className="more__go" aria-hidden="true">
                    <ArrowUpRightIcon />
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
