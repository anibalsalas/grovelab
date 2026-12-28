import type { DefaultServerCellComponentProps } from "payload";

import { totalUnidades } from "@/lib/panel/pedidos";

import estilos from "./listado-pedidos.module.css";

/** Celda «Unidades» del listado: suma de las cantidades de los productos del pedido. */
export function CeldaUnidadesPedido({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  return <span className={estilos.unidades}>{totalUnidades(rowData.items).toLocaleString("es-PE")}</span>;
}
