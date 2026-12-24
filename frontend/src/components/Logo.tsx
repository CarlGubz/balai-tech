interface MarkProps {
  size?: number;
  inverted?: boolean;
  title?: string;
}

/**
 * The BALAI Tech mark: a house holding a </> code symbol.
 * Colors come from theme tokens, so the mark adapts to light and dark mode.
 */
export function Mark({ size = 40, inverted = false, title }: MarkProps) {
  const v = inverted ? "-inv" : "";
  const house = `var(--mark-house${v})`;
  const glyph = `var(--mark-glyph${v})`;
  const slash = `var(--mark-slash${v})`;
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" {...a11y}>
      <path d="M32 5 L59 26 V55 A5 5 0 0 1 54 60 H10 A5 5 0 0 1 5 55 V26 Z" fill={house} stroke={house} strokeWidth="2" strokeLinejoin="round" />
      <path d="M25 34 L17 42 L25 50 M39 34 L47 42 L39 50" fill="none" stroke={glyph} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35.5 31 L28.5 53" fill="none" stroke={slash} strokeWidth="4.5" strokeLinecap="round" />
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
