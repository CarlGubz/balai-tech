import type { ReactNode } from "react";

interface IconProps {
  size?: number;
}

function Svg({ size = 24, strokeWidth = 1.8, children }: IconProps & { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** A 3D cube for CAD/CAM/CAE. */
function CubeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7z" />
      <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
    </Svg>
  );
}

/** A candlestick chart for finance. */
function ChartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 21h18" />
      <path d="M7 4v3M7 14v3M17 6v3M17 15v3M12 3v4M12 13v5" />
      <rect x="5.5" y="7" width="3" height="7" rx="0.5" />
      <rect x="10.5" y="7" width="3" height="6" rx="0.5" />
      <rect x="15.5" y="9" width="3" height="6" rx="0.5" />
    </Svg>
  );
}

/** Code brackets with a spark for software and AI. */
function CodeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
      <path d="M12 8.5 13 11l2.5 1-2.5 1-1 2.5-1-2.5L8.5 12l2.5-1z" />
    </Svg>
  );
}

export function ServiceIcon({ slug, size = 24 }: { slug: string; size?: number }) {
  if (slug.startsWith("cad")) return <CubeIcon size={size} />;
  if (slug.startsWith("finance")) return <ChartIcon size={size} />;
  return <CodeIcon size={size} />;
}

export function ArrowIcon({ size = 18 }: IconProps) {
  return (
    <Svg size={size} strokeWidth={2}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function ArrowUpRightIcon({ size = 16 }: IconProps) {
  return (
    <Svg size={size} strokeWidth={2}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ArrowUpIcon({ size = 16 }: IconProps) {
  return (
    <Svg size={size} strokeWidth={2}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Svg>
  );
}

export function CheckIcon({ size = 16 }: IconProps) {
  return (
    <Svg size={size} strokeWidth={2.4}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function SunIcon({ size = 16 }: IconProps) {
  return (
    <Svg size={size} strokeWidth={2}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Svg>
  );
}

export function MoonIcon({ size = 16 }: IconProps) {
  return (
    <Svg size={size} strokeWidth={2}>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
    </Svg>
  );
}

export function MailIcon({ size = 20 }: IconProps) {
  return (
    <Svg size={size}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </Svg>
  );
}

export function PinIcon({ size = 20 }: IconProps) {
  return (
    <Svg size={size}>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </Svg>
  );
}

export function ClockIcon({ size = 20 }: IconProps) {
  return (
    <Svg size={size}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Svg>
  );
}

export function StarIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
    </svg>
  );
}

/** Icons for the "How we work" steps. */
export function StepIcon({ step, size = 22 }: { step: "discover" | "design" | "build" | "ship"; size?: number }) {
  switch (step) {
    case "discover":
      return (
        <Svg size={size}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m20 20-4.2-4.2" />
        </Svg>
      );
    case "design":
      return (
        <Svg size={size}>
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
          <path d="M17.25 13.5v7.5M13.5 17.25H21" />
        </Svg>
      );
    case "build":
      return (
        <Svg size={size}>
          <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
        </Svg>
      );
    case "ship":
      return (
        <Svg size={size}>
          <path d="M5 15c-1.5 1.3-2 4-2 6 2 0 4.7-.5 6-2" />
          <path d="M9 15 6 12c1.5-4.5 5.5-9 14-9 0 8.5-4.5 12.5-9 14l-3-3" />
          <circle cx="15" cy="9" r="1.6" />
        </Svg>
      );
  }
}
