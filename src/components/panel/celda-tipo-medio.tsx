import type { DefaultServerCellComponentProps } from "payload";

import { tipoDeMedio } from "@/lib/panel/listados";

import estilos from "./celdas-listado.module.css";

/** Insignia del tipo de archivo de un medio: Imagen o PDF. */
export function CeldaTipoMedio({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const tipo = tipoDeMedio(rowData.mimeType);
  return <span className={`${estilos.insignia} ${tipo === "PDF" ? estilos.pdf : estilos.imagen}`}>{tipo}</span>;
}
