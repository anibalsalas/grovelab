/** Iconos de trazo para el catálogo de cultivos. Decorativos: el texto vecino da el significado. */

type IconoProps = { className?: string };

const base = {
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
} as const;

export function IconoFlecha({ className }: IconoProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

export function IconoChat({ className }: IconoProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.5 9.5a6.5 6.5 0 0 1 11.1-4.6A6.5 6.5 0 0 1 10 16a6.6 6.6 0 0 1-2.7-.6L3.5 16.5l1.1-3.3a6.5 6.5 0 0 1-1.1-3.7Z" />
    </svg>
  );
}

export function IconoLupa({ className }: IconoProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="9" r="6" />
      <path d="M13.5 13.5 18 18" />
    </svg>
  );
}

export function IconoCerrar({ className }: IconoProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

export function IconoHoja({ className }: IconoProps) {
  return (
    <svg {...base} className={className}>
      <path d="M10 17V9M10 10C5.5 10 3 7.5 3 4c3.5 0 7 1.5 7 6ZM10 12.5c3.5 0 7-2 7-6-3.5 0-7 2-7 6Z" />
    </svg>
  );
}
