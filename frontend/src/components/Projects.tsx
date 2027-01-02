import { useMemo, useState } from "react";
import type { Project, Service } from "../types";
import { ArrowIcon, ArrowUpRightIcon, ServiceIcon, StarIcon } from "./Icons";
import { SectionHeading } from "./SectionHeading";

interface Props {
  projects: Project[];
  services: Service[];
  onDiscuss: (slug: string) => void;
}

export function Projects({ projects, services, onDiscuss }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const visible = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.service === filter)),
    [filter, projects],
  );
  const activeService = services.find((s) => s.slug === filter);

  const tabs = [{ slug: "all", title: "All", count: projects.length }, ...services.map((s) => ({ slug: s.slug, title: s.title, count: s.project_count }))];

  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeading
          id="projects-title"
          eyebrow="Projects"
          title="Our work"
          lead="Products we've shipped and are building now, across engineering, finance and AI."
        />

        <div className="segmented" role="group" aria-label="Filter projects by service" data-reveal>
          {tabs.map((t) => (
            <button
              key={t.slug}
              type="button"
              className={`segmented__item${filter === t.slug ? " segmented__item--active" : ""}`}
              aria-pressed={filter === t.slug}
              onClick={() => setFilter(t.slug)}
            >
              {t.title}
              <span className="segmented__count">{t.count}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="empty card">
            <div className="icon-tile icon-tile--soft">{activeService && <ServiceIcon slug={activeService.slug} size={26} />}</div>
            <h3>Nothing public here yet</h3>
            <p>
              {activeService
                ? `Our ${activeService.title} work is just getting started. Have something in mind? It could be the first project here.`
                : "Projects will appear here soon."}
            </p>
            {activeService && (
              <button type="button" className="btn btn--primary" onClick={() => onDiscuss(activeService.slug)}>
                Tell us about your project <ArrowIcon size={16} />
              </button>
            )}
          </div>
        ) : (
          <div className="projects" key={filter}>
            {visible.map((p) => (
              <article key={p.slug} className={`card card--interactive project${p.is_featured ? " project--featured" : ""}`}>
                <div className="project__meta">
                  <span className="project__service">
                    <ServiceIcon slug={p.service} size={16} />
                    {p.service_title}
                  </span>
                  <span className={`badge badge--${p.status}`}>
                    <span className="badge__dot" aria-hidden="true" />
                    {p.status_label}
                  </span>
                </div>
                <h3 className="project__title">
                  {p.title}
                  {p.is_featured && (
                    <span className="featured-tag">
                      <StarIcon size={11} /> Featured
                    </span>
                  )}
                </h3>
                <p className="project__summary">{p.summary}</p>
                {p.description && <p className="project__desc">{p.description}</p>}
                {p.tech_stack.length > 0 && (
                  <ul className="chips" aria-label="Technologies">
                    {p.tech_stack.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
                <div className="project__footer">
                  <span className="project__info">
                    {p.client_name && <span>Client: {p.client_name}</span>}
                    {p.year && <span>{p.year}</span>}
                  </span>
                  {p.link && (
                    <a className="project__link" href={p.link} target="_blank" rel="noreferrer">
                      View project <ArrowUpRightIcon />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
