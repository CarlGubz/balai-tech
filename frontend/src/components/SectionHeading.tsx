import type { ReactNode } from "react";

interface Props {
  id: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  children?: ReactNode;
}

/** Shared eyebrow + title + lead block used at the top of each section. */
export function SectionHeading({ id, eyebrow, title, lead, align = "left", children }: Props) {
  return (
    <div className={`section-head section-head--${align}`} data-reveal>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id}>{title}</h2>
        {lead && <p className="section-head__lead">{lead}</p>}
      </div>
      {children}
    </div>
  );
}
