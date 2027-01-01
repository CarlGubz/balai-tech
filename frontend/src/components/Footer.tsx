import type { Company, Service } from "../types";
import { NAV_LINKS } from "./Header";
import { ArrowUpIcon } from "./Icons";
import { Mark, Wordmark } from "./Logo";

interface Props {
  company: Company | null;
  services: Service[];
}

export function Footer({ company, services }: Props) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <a href="#top" className="brand" aria-label="BALAI Tech home">
              <Mark size={32} />
              <Wordmark />
            </a>
            <p className="muted">{company?.meaning || "The house of software."}</p>
          </div>

          <nav aria-label="Footer">
            <h3 className="footer__title">Company</h3>
            <ul className="footer__links">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          {services.length > 0 && (
            <div>
              <h3 className="footer__title">Services</h3>
              <ul className="footer__links">
                {services.map((s) => (
                  <li key={s.slug}>
                    <a href="#services">{s.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="footer__title">Get in touch</h3>
            <ul className="footer__links">
              {company?.email && (
                <li>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </li>
              )}
              {company?.location && <li className="muted">{company.location}</li>}
              <li>
                <a href="#contact">Start a project</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            © {new Date().getFullYear()} {company?.name ?? "BALAI Tech"}. All rights reserved.
          </p>
          <a href="#top" className="footer__top">
            Back to top <ArrowUpIcon size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
