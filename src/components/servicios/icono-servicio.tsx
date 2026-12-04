import type { IconoServicio } from "@/lib/servicios/contenido-servicios";
import { IconoNosotros, type NombreIcono } from "@/components/nosotros/icono-nosotros";

type NuevoIcono = Exclude<IconoServicio, NombreIcono>;

/** Trazos de 24×24, línea de 1.5 (se dibujan con `currentColor`). */
const trazos: Record<NuevoIcono, string[]> = {
  documento: ["M7 3h7l4 4v14H7V3Z", "M14 3v4h4", "M10 12h5", "M10 16h5"],
  contenedor: ["M3 7h18v10H3Z", "M8 7v10", "M13 7v10", "M18 7v10"],
  camion: [
    "M3 6h11v10H3Z",
    "M14 9.5h4l3 3.5v3h-7",
    "M7.5 16.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
    "M17.5 16.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
  ],
  edificio: ["M4 21V8l7-4v17", "M11 21V11l9 4v6", "M2 21h20", "M7 11h1", "M7 15h1"],
  almacen: ["M3 10l9-6 9 6", "M5 10v10h14V10", "M9 20v-6h6v6"],
  globo: [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
    "M3 12h18",
    "M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z",
  ],
  mensaje: ["M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.7-5.1A8.5 8.5 0 1 1 21 12Z"],
  aviso: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z", "M12 11v5", "M12 8h.01"],
  check: ["m5 12 4.5 4.5L19 7"],
};

const heredados = new Set<IconoServicio>(["gota", "brote", "escudo", "brujula", "flecha"]);

type IconoServicioProps = {
  nombre: IconoServicio;
  className?: string;
};

/**
 * Iconos lineales de la página Servicios. Siempre decorativos: el texto vecino da el sentido.
 * Los que ya existen en Nosotros se reutilizan; el resto (logística, documentos, públicos) se
 * dibuja aquí con el mismo trazo.
 */
export function IconoDeServicio({ nombre, className }: IconoServicioProps) {
  if (heredados.has(nombre)) {
    return <IconoNosotros nombre={nombre as NombreIcono} className={className} />;
  }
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
      {trazos[nombre as NuevoIcono].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
