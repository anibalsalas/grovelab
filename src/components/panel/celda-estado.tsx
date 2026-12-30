import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./listado-productos.module.css";

const ESTADOS = {
  published: { texto: "Publicado", clase: estilos.publicado },
  draft: { texto: "Borrador", clase: estilos.borrador },
  changed: { texto: "Con cambios sin publicar", clase: estilos.cambios },
} as const;

/**
 * Celda «Estado» con insignia. Usa `_displayStatus` (lo calcula el listado de Payload:
 * «changed» = hay una versión publicada y un borrador más nuevo) y, si falta, `_status`.
 * El estado se dice con texto además del color.
 */
export function CeldaEstado({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const clave = (rowData._displayStatus ?? rowData._status) as keyof typeof ESTADOS | undefined;
  const estado = clave ? ESTADOS[clave] : undefined;
  if (!estado) {
    return <span>—</span>;
  }
  return <span className={`${estilos.insignia} ${estado.clase}`}>{estado.texto}</span>;
}
