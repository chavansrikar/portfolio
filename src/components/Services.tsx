import { services, type ServiceIcon } from '@/data/site'
import { BrowserIcon, ChartIcon, SparkIcon } from './Icons'

const icons: Record<ServiceIcon, typeof BrowserIcon> = {
  browser: BrowserIcon,
  spark: SparkIcon,
  chart: ChartIcon,
}

export function Services() {
  return (
    <section id="services" className="section services" aria-labelledby="services-title">
      <div className="container">
        <header className="section-head">
          <p className="section-head__kicker">01 · What I do</p>
          <h2 id="services-title" className="section-head__title">
            Three ways I can help.
          </h2>
        </header>

        <div className="services__grid">
          {services.map((service) => {
            const Icon = icons[service.icon]
            return (
              <article className="service" key={service.id}>
                <div className="service__top">
                  <span className="service__icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <span className="service__num" aria-hidden="true">
                    {service.id}
                  </span>
                </div>
                <h3 className="service__title">{service.title}</h3>
                <p className="service__text">{service.text}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
