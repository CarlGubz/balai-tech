import type { CSSProperties } from "react";
import { StepIcon } from "./Icons";
import { SectionHeading } from "./SectionHeading";

const STEPS = [
  {
    key: "discover" as const,
    title: "Discover",
    text: "We learn how you work today and agree on the problem worth solving first.",
  },
  {
    key: "design" as const,
    title: "Design",
    text: "Screens, data models and architecture, reviewed with you before any code is written.",
  },
  {
    key: "build" as const,
    title: "Build",
    text: "Short iterations with working demos, so you see real progress early and often.",
  },
  {
    key: "ship" as const,
    title: "Ship & support",
    text: "We deploy to the cloud, monitor what matters and keep improving it with you.",
  },
];

export function Process() {
  return (
    <section className="section section--soft" id="process" aria-labelledby="process-title">
      <div className="container">
        <SectionHeading
          id="process-title"
          eyebrow="How we work"
          title="From idea to production"
          lead="A simple, transparent process that keeps you close to the work at every stage."
          align="center"
        />
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.key} className="step" data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}>
              <div className="step__head">
                <span className="icon-tile icon-tile--soft">
                  <StepIcon step={s.key} />
                </span>
                <span className="step__num">Step {i + 1}</span>
              </div>
              <h3>{s.title}</h3>
              <p className="muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
