import type { Client, Service } from "../types";
import { ServiceIcon } from "./Icons";

interface Props {
  clients: Client[];
  services: Service[];
}

export function Clients({ clients, services }: Props) {
  const titleFor = (slug: string | null) => services.find((s) => s.slug === slug)?.title;

  return (
    <section className="section section--dark" id="clients" aria-labelledby="clients-title">
      <div className="container">
        <p className="eyebrow eyebrow--light">Clients</p>
        <h2 id="clients-title">Who we build for</h2>

        <ul className="industries">
          {services.map((s) => (
            <li key={s.slug}>
              <ServiceIcon slug={s.slug} />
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
                  <a href={c.website} target="_blank" rel="noreferrer">
                    Visit website
                  </a>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
