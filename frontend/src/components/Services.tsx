import type { CSSProperties } from "react";
import type { Service } from "../types";
import { ArrowIcon, CheckIcon, ServiceIcon } from "./Icons";
import { SectionHeading } from "./SectionHeading";

interface Props {
  services: Service[];
  onDiscuss: (slug: string) => void;
}

export function Services({ services, onDiscuss }: Props) {
  return (
    <section className="section section--soft" id="services" aria-labelledby="services-title">
      <div className="container">
        <SectionHeading
          id="services-title"
          eyebrow="Services"
          title="What we build"
          lead="Three focused practices, one team. Every engagement is designed, built and shipped end to end."
        />
        <div className="services">
          {services.map((s, i) => (
            <article key={s.slug} className="card card--interactive service" data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}>
              <div className="service__top">
                <div className="icon-tile">
                  <ServiceIcon slug={s.slug} size={26} />
                </div>
                <span className="service__index">0{i + 1}</span>
              </div>
              <h3>{s.title}</h3>
              <p className="muted">{s.summary}</p>
              <ul className="checklist">
                {s.capabilities.map((c) => (
                  <li key={c}>
                    <span className="checklist__mark">
                      <CheckIcon size={12} />
                    </span>
                    {c}
                  </li>
                ))}
              </ul>
              {s.note && <p className="service__note">{s.note}</p>}
              <button type="button" className="btn btn--link service__cta" onClick={() => onDiscuss(s.slug)}>
                Discuss a {s.title.split(":")[0].split(" ")[0]} project <ArrowIcon size={16} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
