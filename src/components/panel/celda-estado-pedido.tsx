import type { DefaultServerCellComponentProps } from "payload";

import { InsigniaEstadoPedido } from "./insignia-estado-pedido";

/** Celda «Estado» del listado de Pedidos, con la insignia compartida. Se registra como `Cell` del campo `estado`. */
export function CeldaEstadoPedido({ cellData }: DefaultServerCellComponentProps) {
  return <InsigniaEstadoPedido estado={cellData} />;
}
