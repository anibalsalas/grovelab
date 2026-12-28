import type { DefaultServerCellComponentProps } from "payload";

import { resumenProductos } from "@/lib/panel/dashboard";

import estilos from "./listado-pedidos.module.css";

/** Celda «Productos» del listado: «Koala», «Koala y 2 más». */
export function CeldaProductosPedido({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const resumen = resumenProductos(rowData.items);
  return (
    <span className={estilos.productos} title={resumen}>
      {resumen}
    </span>
  );
}
