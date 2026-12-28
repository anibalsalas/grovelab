import type { Payload } from "payload";

import { FiltrosPedidosCliente } from "./filtros-pedidos-cliente";

type Props = {
  payload: Payload;
  user?: unknown;
};

/**
 * Filtros en línea del listado de Pedidos (estado, zona y rango de fechas). Se registra en
 * `admin.components.beforeListTable`. Las zonas se leen con el usuario del panel
 * (`overrideAccess: false`): cada rol ve solo las que ya puede leer.
 */
export async function FiltrosPedidos({ payload, user }: Props) {
  const { docs } = await payload.find({
    collection: "zonas-comerciales",
    depth: 0,
    pagination: false,
    sort: "orden",
    select: { nombre: true },
    overrideAccess: false,
    user: user as Parameters<Payload["find"]>[0]["user"],
  });
  return <FiltrosPedidosCliente zonas={docs.map((zona) => ({ id: String(zona.id), nombre: zona.nombre }))} />;
}
