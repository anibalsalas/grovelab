/**
 * Pedido seleccionado en el listado de Pedidos (el que muestra el panel «Detalle de solicitud»).
 * Es un almacén mínimo compartido entre el botón «Ver detalle» de cada fila y el panel, que son
 * componentes de Payload independientes (no comparten un padre de React). Sin dependencias de React:
 * la conexión con React está en `components/panel/usar-seleccion-detalle.ts`.
 */

export type SeleccionDetalle = {
  /** Id del pedido seleccionado, o `null` si no hay panel abierto. */
  id: string | null;
  /** Botón que abrió el panel, para devolverle el foco al cerrarlo. */
  disparador: HTMLElement | null;
};

export const SELECCION_VACIA: SeleccionDetalle = { id: null, disparador: null };

let actual: SeleccionDetalle = SELECCION_VACIA;
const oyentes = new Set<() => void>();

/** Devuelve siempre el mismo objeto hasta que la selección cambia (requisito de `useSyncExternalStore`). */
export function obtenerSeleccion(): SeleccionDetalle {
  return actual;
}

export function fijarSeleccion(id: string | null, disparador: HTMLElement | null = null): void {
  if (actual.id === id && actual.disparador === disparador) {
    return;
  }
  actual = id === null ? SELECCION_VACIA : { id, disparador };
  for (const oyente of oyentes) {
    oyente();
  }
}

export function suscribirSeleccion(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}
