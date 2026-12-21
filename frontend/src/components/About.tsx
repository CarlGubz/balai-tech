import type { Company } from "../types";

export function About({ company }: { company: Company }) {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container about">
        <div>
          <p className="eyebrow">About us</p>
          <h2 id="about-title">A house for software, a home for your ideas</h2>
        </div>
        <div className="about__body">
          {company.meaning && <p className="about__meaning">{company.meaning}</p>}
          {company.mission && <p>{company.mission}</p>}
          {company.location && (
            <p className="muted">
              {company.location}-based, working with clients anywhere.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
