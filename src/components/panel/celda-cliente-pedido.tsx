import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./listado-pedidos.module.css";

/**
 * Celda «Cliente» del listado: nombre y ciudad. Un pedido enviado sin datos personales (sin política
 * de privacidad publicada) queda sin nombre: se dice así, no se inventa. Solo la ven administrador y ventas.
 */
export function CeldaClientePedido({ cellData, rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const nombre = typeof cellData === "string" ? cellData.trim() : "";
  const ciudad = typeof rowData.ciudad === "string" ? rowData.ciudad.trim() : "";
  if (!nombre) {
    return <span className={estilos.sinDatos}>Sin datos personales</span>;
  }
  return (
    <div className={estilos.cliente}>
      <span className={estilos.clienteNombre}>{nombre}</span>
      {ciudad ? <span className={estilos.apoyo}>{ciudad}</span> : null}
    </div>
  );
}
