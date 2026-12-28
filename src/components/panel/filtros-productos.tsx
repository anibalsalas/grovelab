import type { Payload } from "payload";

import { FiltrosProductosCliente } from "./filtros-productos-cliente";

type Props = {
  payload: Payload;
  user?: unknown;
};

/**
 * Filtros en línea del listado de Productos (categoría y estado). Se registra en
 * `admin.components.beforeListTable`. Las categorías se leen con el usuario del panel
 * (`overrideAccess: false`), así que cada rol ve solo lo que ya puede leer.
 */
export async function FiltrosProductos({ payload, user }: Props) {
  const { docs } = await payload.find({
    collection: "categorias",
    depth: 0,
    pagination: false,
    sort: "orden",
    select: { nombre: true },
    overrideAccess: false,
    user: user as Parameters<Payload["find"]>[0]["user"],
  });
  return (
    <FiltrosProductosCliente
      categorias={docs.map((categoria) => ({ id: String(categoria.id), nombre: categoria.nombre }))}
    />
  );
}
