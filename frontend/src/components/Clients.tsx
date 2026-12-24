import type { Client, Service } from "../types";
import { ArrowUpRightIcon, ServiceIcon } from "./Icons";

interface Props {
  clients: Client[];
  services: Service[];
}

export function Clients({ clients, services }: Props) {
  const titleFor = (slug: string | null) => services.find((s) => s.slug === slug)?.title;

  return (
    <section className="section" id="clients" aria-labelledby="clients-title">
      <div className="container">
        <div className="panel" data-reveal>
          <div className="panel__glow" aria-hidden="true" />
          <div className="panel__head">
            <p className="eyebrow eyebrow--on-dark">Clients</p>
            <h2 id="clients-title">Who we build for</h2>
          </div>

          <ul className="industries">
            {services.map((s) => (
              <li key={s.slug}>
                <span className="industries__icon">
                  <ServiceIcon slug={s.slug} />
                </span>
                <span>{s.title}</span>
              </li>
            ))}
          </ul>

          {clients.length === 0 ? (
            <p className="clients__empty">
              We're taking on our first clients in these industries. Your company could be the first one featured here.
            </p>
          ) : (
            <div className="clients">
              {clients.map((c) => (
                <figure key={c.id} className="client">
                  {c.logo_url ? (
                    <img src={c.logo_url} alt={c.name} loading="lazy" />
                  ) : (
                    <div className="client__name">{c.name}</div>
                  )}
                  {c.service && <figcaption className="client__industry">{titleFor(c.service)}</figcaption>}
                  {c.testimonial && (
                    <blockquote>
                      <p>“{c.testimonial}”</p>
                      {c.testimonial_author && <cite>{c.testimonial_author}</cite>}
                    </blockquote>
                  )}
                  {c.website && (
                    <a className="client__link" href={c.website} target="_blank" rel="noreferrer">
                      Visit website <ArrowUpRightIcon size={14} />
                    </a>
                  )}
                </figure>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
