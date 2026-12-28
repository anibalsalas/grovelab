type NombreIcono =
  | "brote"
  | "horizonte"
  | "brujula"
  | "hoja"
  | "gota"
  | "escudo"
  | "flecha";

/** Trazos de 24×24, línea de 1.5 (se dibujan con `currentColor`). */
const trazos: Record<NombreIcono, string[]> = {
  brote: ["M12 21v-9", "M12 13c-4.5 0-7-2.5-7-7 4.5 0 7 2.5 7 7Z", "M12 11c0-3.5 2.2-6 6-6 0 3.8-2.4 6-6 6Z"],
  horizonte: ["M3 17h18", "M6 21h12", "M7 17a5 5 0 0 1 10 0", "M12 7V4", "M5.6 9.6 3.8 7.8", "M18.4 9.6l1.8-1.8"],
  brujula: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "m15.5 8.5-2.3 4.7-4.7 2.3 2.3-4.7 4.7-2.3Z"],
  hoja: ["M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z", "M5 19 13 11"],
  gota: ["M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11Z", "M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"],
  escudo: ["M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z", "m9 12 2 2 4-4"],
  flecha: ["M4 12h15", "m13 6 6 6-6 6"],
};

type IconoNosotrosProps = {
  nombre: NombreIcono;
  className?: string;
};

/** Iconos lineales de la página Nosotros. Siempre decorativos: el texto vecino da el sentido. */
export function IconoNosotros({ nombre, className }: IconoNosotrosProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {trazos[nombre].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export type { NombreIcono };
