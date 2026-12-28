import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./listado-productos.module.css";

/**
 * Celda «Acciones» del listado de Productos: ver la ficha en el sitio (solo si hay una versión
 * publicada) y editar. Cada botón lleva su nombre accesible con el nombre del producto.
 */
export function CeldaAccionesProducto({ rowData, payload }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const nombre = String(rowData.nombre ?? "producto");
  const estado = String(rowData._displayStatus ?? rowData._status ?? "");
  const publicado = estado === "published" || estado === "changed";
  const rutaEdicion = `${payload.config.routes.admin}/collections/productos/${rowData.id}`;

  return (
    <div className={estilos.acciones}>
      {publicado && rowData.slug ? (
        <a
          href={`/productos/${rowData.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={estilos.accion}
          aria-label={`Ver ${nombre} en el sitio (se abre en otra pestaña)`}
          title="Ver en el sitio"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </a>
      ) : null}
      <Link
        href={rutaEdicion}
        className={estilos.accion}
        aria-label={`Editar ${nombre}`}
        title="Editar"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="M13 7l4 4" />
        </svg>
      </Link>
    </div>
  );
}
