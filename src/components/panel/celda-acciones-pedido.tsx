import type { DefaultServerCellComponentProps } from "payload";

import { numeroPedido } from "@/lib/panel/pedidos";

import { BotonVerDetalle } from "./boton-ver-detalle";

/** Celda «Acción» del listado de Pedidos: botón «Ver detalle», que abre el panel lateral. */
export function CeldaAccionesPedido({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  return <BotonVerDetalle id={String(rowData.id)} numero={numeroPedido(rowData.id)} />;
}
