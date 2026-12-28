import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { puedeEditarContenido } from "@/lib/panel/usuario-actual";

import estilosPedidos from "./listado-pedidos.module.css";
import estilos from "./listado-productos.module.css";

type Props = DefaultServerCellComponentProps & {
  coleccion: string;
  campoNombre: string;
  rutaPublica?: string;
  textoEditar?: string;
  campoUrl?: string;
};

/**
 * Celda «Acciones» genérica: ver en el sitio (solo si hay una versión publicada y hay dirección pública), abrir
 * el archivo (Medios) y editar (quien no puede editar, como Ventas en Zonas, ve «Ver detalle»). Cada botón lleva su nombre accesible con el nombre del registro.
 * Se registra con `columnaAcciones(...)` (`lib/panel/columnas-listado.ts`).
 */
export async function CeldaAccionesColeccion({ rowData, payload, coleccion, campoNombre, rutaPublica, textoEditar, campoUrl }: Props) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const nombre = String(rowData[campoNombre] || rowData.filename || "registro");
  const estado = String(rowData._displayStatus ?? rowData._status ?? "");
  const conBorradores = estado !== "";
  const publicado = !conBorradores || estado === "published" || estado === "changed";
  const slug = typeof rowData.slug === "string" ? rowData.slug : "";
  const direccion =
    rutaPublica && publicado && (!rutaPublica.includes("{slug}") || slug)
      ? rutaPublica.replace("{slug}", encodeURIComponent(slug))
      : undefined;
  const archivo = campoUrl && typeof rowData[campoUrl] === "string" ? String(rowData[campoUrl]) : undefined;
  const puedeEditar = await puedeEditarContenido(payload);
  const rutaEdicion = `${payload.config.routes.admin}/collections/${coleccion}/${rowData.id}`;

  const icono = (trazos: string[]) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {trazos.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );

  return (
    <div className={estilos.acciones}>
      {direccion ? (
        <a
          href={direccion}
          target="_blank"
          rel="noopener noreferrer"
          className={estilos.accion}
          aria-label={`Ver ${nombre} en el sitio (se abre en otra pestaña)`}
          title="Ver en el sitio"
        >
          {icono(["M2 12s3.5-7 10 -7 10 7 10 7-3.5 7-10 7S2 12 2 12z", "M12 9a3 3 0 100 6 3 3 0 000-6z"])}
        </a>
      ) : null}
      {archivo ? (
        <a
          href={archivo}
          target="_blank"
          rel="noopener noreferrer"
          className={estilos.accion}
          aria-label={`Abrir el archivo ${nombre} (se abre en otra pestaña)`}
          title="Abrir el archivo"
        >
          {icono(["M14 4h6v6", "M20 4l-9 9", "M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"])}
        </a>
      ) : null}
      {textoEditar || !puedeEditar ? (
        <Link href={rutaEdicion} className={estilosPedidos.verDetalle} aria-label={`${textoEditar ?? "Ver detalle"}: ${nombre}`}>
          {textoEditar ?? "Ver detalle"}
        </Link>
      ) : (
        <Link href={rutaEdicion} className={estilos.accion} aria-label={`Editar ${nombre}`} title="Editar">
          {icono(["M4 20h4L19 9l-4-4L4 16z", "M13 7l4 4"])}
        </Link>
      )}
    </div>
  );
}
