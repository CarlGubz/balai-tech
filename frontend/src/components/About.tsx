import type { Company, Project, Service } from "../types";
import { SectionHeading } from "./SectionHeading";

interface Props {
  company: Company;
  services: Service[];
  projects: Project[];
}

export function About({ company, services, projects }: Props) {
  const inProgress = projects.filter((p) => p.status === "in_progress").length;
  const stats = [
    { value: String(services.length), label: "Service lines" },
    { value: String(projects.length), label: "Public projects" },
    { value: String(inProgress), label: "In active development" },
    { value: "E2E", label: "Database to interface" },
  ];

  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container about">
        <SectionHeading id="about-title" eyebrow="About us" title="A house for software, a home for your ideas" />
        <div className="about__body" data-reveal>
          {company.meaning && <p className="about__meaning">{company.meaning}</p>}
          {company.mission && <p>{company.mission}</p>}
          {company.location && <p className="muted">{company.location}-based, working with clients anywhere.</p>}
        </div>
        <dl className="stats" data-reveal>
          {stats.map((s) => (
            <div key={s.label} className="stat">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
