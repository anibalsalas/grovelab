import { fechaCorta } from "@/lib/panel/contar-seguro";
import { numeroPedido, totalUnidades } from "@/lib/panel/pedidos";

import estilos from "./detalle-pedido.module.css";
import { InsigniaEstadoPedido } from "./insignia-estado-pedido";

type Props = { data?: Record<string, unknown> };

/**
 * Cabecera del detalle de un pedido: «Detalle de solicitud», número, estado y los datos clave.
 * Se registra como `Field` de un campo `ui` (sin datos). Lee el documento guardado (`data`); los
 * pedidos no se crean desde el panel, así que siempre hay uno. Son solicitudes de cotización, no ventas.
 */
export function EncabezadoPedido({ data }: Props) {
  const items = Array.isArray(data?.items) ? (data.items as { cantidad?: unknown }[]) : [];
  const destino = data?.destino === "zona" ? "Asesor de la zona" : data?.destino === "general" ? "Número general" : "—";

  return (
    <header className={estilos.encabezado}>
      <p className={estilos.rotulo}>Detalle de solicitud</p>
      <div className={estilos.fila}>
        <h2 className={estilos.numero}>Pedido {numeroPedido(data?.id)}</h2>
        <InsigniaEstadoPedido estado={data?.estado} />
      </div>
      <dl className={estilos.datos}>
        <div>
          <dt>Fecha de solicitud</dt>
          <dd>{fechaCorta(data?.createdAt)}</dd>
        </div>
        <div>
          <dt>Unidades solicitadas</dt>
          <dd>{totalUnidades(items).toLocaleString("es-PE")}</dd>
        </div>
        <div>
          <dt>Recibió el mensaje</dt>
          <dd>{destino}</dd>
        </div>
      </dl>
    </header>
  );
}
