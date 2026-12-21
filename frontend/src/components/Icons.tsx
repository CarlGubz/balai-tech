const common = {
  width: 28,
  height: 28,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** A 3D cube for CAD/CAM/CAE. */
function CubeIcon() {
  return (
    <svg {...common}>
      <path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7z" />
      <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
    </svg>
  );
}

/** A candlestick chart for finance. */
function ChartIcon() {
  return (
    <svg {...common}>
      <path d="M3 21h18" />
      <path d="M7 4v3M7 14v3M17 6v3M17 15v3M12 3v4M12 13v5" />
      <rect x="5.5" y="7" width="3" height="7" rx="0.5" />
      <rect x="10.5" y="7" width="3" height="6" rx="0.5" />
      <rect x="15.5" y="9" width="3" height="6" rx="0.5" />
    </svg>
  );
}

/** Code brackets with a spark for software and AI. */
function CodeIcon() {
  return (
    <svg {...common}>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
      <path d="M12 8.5 13 11l2.5 1-2.5 1-1 2.5-1-2.5L8.5 12l2.5-1z" />
    </svg>
  );
}

export function ServiceIcon({ slug }: { slug: string }) {
  if (slug.startsWith("cad")) return <CubeIcon />;
  if (slug.startsWith("finance")) return <ChartIcon />;
  return <CodeIcon />;
}

export function ArrowIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
