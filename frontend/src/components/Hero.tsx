import type { Company, Service } from "../types";
import { ArrowIcon } from "./Icons";
import { Mark } from "./Logo";

interface Props {
  company: Company;
  services: Service[];
}

export function Hero({ company, services }: Props) {
  return (
    <section className="hero" id="top">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow">{company.name}</p>
          <h1>{company.tagline}</h1>
          <p className="hero__lead">{company.description}</p>
          <div className="hero__actions">
            <a href="#projects" className="btn btn--primary">
              See our work <ArrowIcon />
            </a>
            <a href="#contact" className="btn btn--ghost">
              Start a project
            </a>
          </div>
          {services.length > 0 && (
            <ul className="hero__services" aria-label="What we build">
              {services.map((s) => (
                <li key={s.slug}>{s.title}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="hero__art" aria-hidden="true">
          <div className="hero__tile">
            <Mark size={180} inverted />
          </div>
          <pre className="hero__code">
            <span className="tok-k">const</span> balai = <span className="tok-s">"house"</span>;{"\n"}
            <span className="tok-k">export</span> <span className="tok-k">default</span> build(balai);
          </pre>
        </div>
      </div>
    </section>
  );
}
