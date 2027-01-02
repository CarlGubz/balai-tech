interface MarkProps {
  size?: number;
  inverted?: boolean;
  title?: string;
}

/** House silhouette that doubles as a letter B: gable roof, two openings, notched right side. */
const HOUSE =
  "M32 4 L58 26.5 V33 L52 38.5 L58 44 V60 H6 V26.5 Z M17 31.4 V33.5 H47 V31.4 L32 18.4 Z M17 43.5 V50 H47 V43.5 Z";
/** The lit gable. Drawn behind the house and slightly oversized so no seam shows. */
const LIGHT = "M16 30.9 V34.5 H48 V30.9 L32 17 Z";

/**
 * The BALAI Tech mark: a house ("balai") shaped like a letter B, with a light on under the roof.
 * Colors come from theme tokens, so the mark adapts to light and dark mode.
 * Keep the shapes in sync with public/favicon.svg.
 */
export function Mark({ size = 40, inverted = false, title }: MarkProps) {
  const v = inverted ? "-inv" : "";
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" {...a11y}>
      <path d={LIGHT} fill={`var(--mark-light${v})`} />
      <path d={HOUSE} fill={`var(--mark-house${v})`} fillRule="evenodd" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="wordmark__balai">BALAI</span>
      <span className="wordmark__tech">Tech</span>
    </span>
  );
}
