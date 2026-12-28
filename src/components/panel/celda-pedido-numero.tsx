import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { numeroPedido } from "@/lib/panel/pedidos";

import estilos from "./listado-pedidos.module.css";

/** Celda «Pedido» del listado: «N.º 25», enlace al detalle. */
export function CeldaPedidoNumero({ rowData, payload }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const ruta = `${payload.config.routes.admin}/collections/pedidos/${rowData.id}`;
  return (
    <Link href={ruta} className={estilos.numero}>
      {numeroPedido(rowData.id)}
    </Link>
  );
}
