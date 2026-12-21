import type { Company } from "../types";
import { Mark, Wordmark } from "./Logo";

export function Footer({ company }: { company: Company | null }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="brand">
          <Mark size={32} inverted />
          <Wordmark inverted />
        </div>
        <p>
          © {new Date().getFullYear()} {company?.name ?? "BALAI Tech"}
          {company?.location ? ` · ${company.location}` : ""}
        </p>
      </div>
    </footer>
  );
}
