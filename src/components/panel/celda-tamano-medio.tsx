import type { DefaultServerCellComponentProps } from "payload";

import { formatoTamano } from "@/lib/panel/listados";

import estilos from "./celdas-listado.module.css";

/** Tamaño del archivo de un medio en palabras («850 KB»). */
export function CeldaTamanoMedio({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  return <span className={estilos.tamano}>{formatoTamano(rowData.filesize)}</span>;
}
