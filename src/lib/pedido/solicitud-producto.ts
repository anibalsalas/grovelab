import { consolidarFilas } from "./almacen-local.ts";
import {
  CANTIDAD_MAXIMA,
  CANTIDAD_MINIMA,
  esquemaFilaPedido,
  type FilaPedido,
} from "./esquema.ts";
import { construirMensaje } from "./mensaje-whatsapp.ts";

/** Lógica pura de «Solicitar pedido por WhatsApp» desde la ficha de un producto. */

export type ItemSolicitud = Pick<FilaPedido, "presentacion" | "cantidad">;

/** Filas de «Mi pedido» que pertenecen a un producto (el pedido puede traer otros). */
export function filasDelProducto(
  filas: readonly FilaPedido[],
  slug: string,
): FilaPedido[] {
  return filas.filter((fila) => fila.slug === slug);
}

export function totalUnidades(filas: readonly Pick<FilaPedido, "cantidad">[]): number {
  return filas.reduce((suma, fila) => suma + fila.cantidad, 0);
}

/** Acota una cantidad al rango permitido; lo que no es número entero vuelve al mínimo. */
export function acotarCantidad(valor: number): number {
  if (!Number.isFinite(valor)) {
    return CANTIDAD_MINIMA;
  }
  return Math.min(CANTIDAD_MAXIMA, Math.max(CANTIDAD_MINIMA, Math.trunc(valor)));
}

/**
 * ¿Hay algo que solicitar? Exige al menos una presentación con cantidad entera
 * dentro del rango. Se usa en el navegador (mensaje inmediato) y en el servidor.
 */
export function haySolicitudValida(items: readonly ItemSolicitud[]): boolean {
  return (
    items.length > 0 &&
    items.every((item) =>
      esquemaFilaPedido
        .pick({ presentacion: true, cantidad: true })
        .safeParse(item).success,
    )
  );
}

/** Suma las cantidades repetidas de una misma presentación. */
export function consolidarItems(
  slug: string,
  items: readonly ItemSolicitud[],
): ItemSolicitud[] {
  return consolidarFilas(items.map((item) => ({ slug, ...item }))).map(
    ({ presentacion, cantidad }) => ({ presentacion, cantidad }),
  );
}

export function construirEnlaceProducto(baseSitio: string, slug: string): string {
  return `${baseSitio.replace(/\/+$/, "")}/productos/${encodeURIComponent(slug)}`;
}

/**
 * Texto que se abre en WhatsApp: una línea por presentación y el enlace de la ficha.
 * No incluye precios, stock ni disponibilidad: Grovelab los confirma por el chat.
 */
export function construirMensajeProducto(datos: {
  nombre: string;
  enlace: string;
  items: readonly ItemSolicitud[];
  numeroPedido?: number;
}): string {
  const cuerpo = construirMensaje({
    items: datos.items.map((item) => ({ nombre: datos.nombre, ...item })),
    numeroPedido: datos.numeroPedido,
  });
  return `${cuerpo}\nProducto: ${datos.enlace}`;
}
