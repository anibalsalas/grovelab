/**
 * Lógica pura del módulo Pedidos del panel (plan 07, F7): totales y textos. Sin dependencias de
 * Payload ni de React; se prueba aparte.
 */

type ItemConCantidad = { cantidad?: unknown } | null | undefined;

/** Suma de la cantidad de todos los ítems del pedido (los valores no numéricos no cuentan). */
export function totalUnidades(items: ItemConCantidad[] | null | undefined): number {
  return (items ?? []).reduce<number>((suma, item) => {
    const cantidad = typeof item?.cantidad === "number" && Number.isFinite(item.cantidad) ? item.cantidad : 0;
    return suma + cantidad;
  }, 0);
}

/** Número de solicitud tal como se muestra: «N.º 25». */
export function numeroPedido(id: unknown): string {
  return typeof id === "number" || typeof id === "string" ? `N.º ${id}` : "—";
}

/** «1 solicitud» / «12 solicitudes» (para el contador sobre la tabla). */
export function textoSolicitudes(cantidad: number): string {
  if (cantidad === 0) {
    return "Sin solicitudes";
  }
  return cantidad === 1 ? "1 solicitud encontrada" : `${cantidad.toLocaleString("es-PE")} solicitudes encontradas`;
}

export const OPCIONES_ESTADO_PEDIDO = [
  { valor: "nuevo", texto: "Nuevo" },
  { valor: "contactado", texto: "Contactado" },
  { valor: "cotizado", texto: "Cotizado" },
  { valor: "cerrado", texto: "Cerrado" },
  { valor: "descartado", texto: "Descartado" },
] as const;

const CAMPOS_DETALLE = [
  "estado",
  "createdAt",
  "nombre",
  "telefono",
  "ciudad",
  "zona",
  "cultivo",
  "hectareas",
  "destino",
  "notaInterna",
] as const;

const CAMPOS_ITEM_DETALLE = ["nombreProducto", "presentacion", "cantidad"] as const;

/**
 * Dirección REST con la que el panel lateral pide un pedido: solo los campos que muestra, con el nombre
 * de la zona y del cultivo (profundidad 1) y sin cargar el producto de cada ítem.
 * Los permisos los aplica el servidor con la sesión de quien mira.
 */
export function urlDetallePedido(id: string): string {
  const parametros = new URLSearchParams({ depth: "1" });
  for (const campo of CAMPOS_DETALLE) {
    parametros.set(`select[${campo}]`, "true");
  }
  for (const campo of CAMPOS_ITEM_DETALLE) {
    parametros.set(`select[items][${campo}]`, "true");
  }
  parametros.set("populate[zonas-comerciales][nombre]", "true");
  parametros.set("populate[cultivos][nombre]", "true");
  return `/api/pedidos/${encodeURIComponent(id)}?${parametros.toString()}`;
}
