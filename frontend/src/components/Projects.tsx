import { useMemo, useState } from "react";
import type { Project, Service } from "../types";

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

  return (
    <section className="section" id="projects" aria-labelledby="projects-title">
      <div className="container">
        <p className="eyebrow">Projects</p>
        <h2 id="projects-title">Our work</h2>

        <div className="tabs" role="group" aria-label="Filter projects by service">
          <button className={`tab${filter === "all" ? " tab--active" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All <span className="tab__count">{projects.length}</span>
          </button>
          {services.map((s) => (
            <button
              key={s.slug}
              className={`tab${filter === s.slug ? " tab--active" : ""}`}
              aria-pressed={filter === s.slug}
              onClick={() => setFilter(s.slug)}
            >
              {s.title} <span className="tab__count">{s.project_count}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="empty card">
            <h3>Nothing public here yet</h3>
            <p>
              {activeService
                ? `Our ${activeService.title} work is just getting started. Have something in mind? It could be the first project here.`
                : "Projects will appear here soon."}
            </p>
            {activeService && (
              <button className="btn btn--primary" onClick={() => onDiscuss(activeService.slug)}>
                Tell us about your project
              </button>
            )}
          </div>
        ) : (
          <div className="projects">
            {visible.map((p) => (
              <article key={p.slug} className={`card project${p.is_featured ? " project--featured" : ""}`}>
                <div className="project__meta">
                  <span className="project__service">{p.service_title}</span>
                  <span className={`badge badge--${p.status}`}>{p.status_label}</span>
                </div>
                <h3>{p.title}</h3>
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
                  {p.client_name && <span className="muted">Client: {p.client_name}</span>}
                  {p.year && <span className="muted">{p.year}</span>}
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noreferrer">
                      View project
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
