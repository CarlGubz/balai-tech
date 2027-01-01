import type { Company, Service } from "../types";
import { ArrowIcon, ServiceIcon } from "./Icons";

interface Props {
  company: Company;
  services: Service[];
}

/** Puts the tagline's last word in the brand gradient, e.g. "Your software <house>". */
function Tagline({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <span className="gradient-text">{text}</span>;
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className="gradient-text">{last}</span>
    </>
  );
}

const FLOATS: { slug: string; label: string }[] = [
  { slug: "cad-cam-cae", label: "CAD · CAE · CAM" },
  { slug: "finance-forex-eas", label: "Agentic EAs" },
  { slug: "software-ai", label: "Web & AI apps" },
];

export function Hero({ company, services }: Props) {
  return (
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__grid" />
        <div className="hero__glow hero__glow--a" />
        <div className="hero__glow hero__glow--b" />
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          {/* <p className="pill">
            <span className="pill__dot" aria-hidden="true" />
            {company.location ? `${company.location}-based software house` : company.name}
          </p> */}
          <h1 className="hero__title">
            <Tagline text={company.tagline || company.name} />
          </h1>
          <p className="hero__lead">{company.description}</p>
          <div className="hero__actions">
            <a href="#contact" className="btn btn--primary btn--lg">
              Start a project <ArrowIcon />
            </a>
            <a href="#projects" className="btn btn--secondary btn--lg">
              See our work
            </a>
          </div>
          {services.length > 0 && (
            <ul className="hero__services" aria-label="What we build">
              {services.map((s) => (
                <li key={s.slug}>
                  <ServiceIcon slug={s.slug} size={16} />
                  {s.title}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div className="window">
            <div className="window__bar">
              <span className="window__dots">
                <i />
                <i />
                <i />
              </span>
              <span className="window__tab">balai.ts</span>
            </div>
            <pre className="window__code">
              <code>
                <span className="ln"><span className="tok-k">import</span> {"{ design, build, ship }"} <span className="tok-k">from</span> <span className="tok-s">"@balai/house"</span>;</span>
                <span className="ln"> </span>
                <span className="ln"><span className="tok-k">const</span> project = <span className="tok-k">await</span> <span className="tok-f">design</span>(yourIdea);</span>
                <span className="ln"><span className="tok-k">await</span> <span className="tok-f">build</span>(project, {"{"}</span>
                <span className="ln">  stack: <span className="tok-s">"full"</span>,</span>
                <span className="ln">  ai: <span className="tok-n">true</span>,</span>
                <span className="ln">{"}"});</span>
                <span className="ln"> </span>
                <span className="ln"><span className="tok-f">ship</span>(project); <span className="tok-c">// to production</span></span>
              </code>
            </pre>
          </div>
          {FLOATS.map((f, i) => (
            <div key={f.slug} className={`float float--${i + 1}`}>
              <span className="float__icon">
                <ServiceIcon slug={f.slug} size={18} />
              </span>
              {f.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
