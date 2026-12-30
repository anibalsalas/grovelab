import type { DefaultServerCellComponentProps } from "payload";

import { fechaCorta } from "@/lib/panel/contar-seguro";

type Props = DefaultServerCellComponentProps & { campo?: string };

/** Celda de fecha corta en hora de Lima («17 dic. 2026»). Con `campo` lee ese campo de la fila (p. ej. `createdAt`). */
export function CeldaFecha({ cellData, rowData, campo }: Props) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  return <span>{fechaCorta(campo ? rowData[campo] : cellData)}</span>;
}
