import type { Service } from "../types";
import { ServiceIcon } from "./Icons";

interface Props {
  services: Service[];
  onDiscuss: (slug: string) => void;
}

export function Services({ services, onDiscuss }: Props) {
  return (
    <section className="section section--tinted" id="services" aria-labelledby="services-title">
      <div className="container">
        <p className="eyebrow">Services</p>
        <h2 id="services-title">What we build</h2>
        <div className="services">
          {services.map((s) => (
            <article key={s.slug} className="card service">
              <div className="service__icon">
                <ServiceIcon slug={s.slug} />
              </div>
              <h3>{s.title}</h3>
              <p>{s.summary}</p>
              <ul className="checklist">
                {s.capabilities.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              {s.note && <p className="service__note">{s.note}</p>}
              <button className="btn btn--link" onClick={() => onDiscuss(s.slug)}>
                Discuss a {s.title.split(":")[0].split(" ")[0]} project
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
