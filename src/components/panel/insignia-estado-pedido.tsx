import { etiquetaEstadoPedido } from "@/lib/panel/dashboard";

import estilos from "./insignia-estado-pedido.module.css";

const CLASES: Record<string, string | undefined> = {
  nuevo: estilos.nuevo,
  contactado: estilos.contactado,
  cotizado: estilos.cotizado,
  cerrado: estilos.cerrado,
  descartado: estilos.descartado,
};

/**
 * Insignia del estado de un pedido: texto + ícono + color (el estado nunca depende solo del color).
 * La usan el dashboard, el listado y el detalle de Pedidos. Un estado desconocido se muestra tal cual,
 * con el estilo neutro: no se inventan estados.
 */
export function InsigniaEstadoPedido({ estado }: { estado: unknown }) {
  const clave = typeof estado === "string" ? estado : "";
  return (
    <span className={`${estilos.insignia} ${CLASES[clave] ?? estilos.descartado}`}>
      {etiquetaEstadoPedido(estado)}
    </span>
  );
}
