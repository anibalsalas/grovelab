/**
 * Lógica pura del dashboard «Panel de control» (plan 07, F3). Sin dependencias de Payload ni de
 * React: la usan la configuración (diseño por rol) y los widgets (textos), y se prueba aparte.
 * Va con extensión `.ts` en los imports que la usan porque la carga el CLI de Payload.
 */

export type AnchoWidget = "full" | "large" | "medium" | "small" | "x-large" | "x-small";

/** Identificadores de los widgets del panel; deben coincidir con `admin.dashboard.widgets` en payload.config.ts. */
export type SlugWidgetPanel =
  | "panel-encabezado"
  | "panel-indicadores"
  | "panel-accesos"
  | "panel-pedidos-recientes"
  | "panel-consultas-recientes";

/** Una variante por slug (no un solo objeto con la unión): así TypeScript la reconoce como diseño válido de Payload. */
export type InstanciaWidget = {
  [S in SlugWidgetPanel]: { widgetSlug: S; width: AnchoWidget };
}[SlugWidgetPanel];

const ENCABEZADO: InstanciaWidget = { widgetSlug: "panel-encabezado", width: "full" };
const INDICADORES: InstanciaWidget = { widgetSlug: "panel-indicadores", width: "full" };
const ACCESOS: InstanciaWidget = { widgetSlug: "panel-accesos", width: "full" };
const PEDIDOS: InstanciaWidget = { widgetSlug: "panel-pedidos-recientes", width: "full" };
const CONSULTAS: InstanciaWidget = { widgetSlug: "panel-consultas-recientes", width: "full" };

/**
 * Widgets que se muestran por defecto según el rol. Es solo el diseño inicial: cada widget
 * vuelve a comprobar los permisos del usuario y no pinta nada que no pueda leer.
 * Un rol desconocido recibe solo el encabezado, los indicadores y los accesos permitidos.
 */
export function layoutPorRol(rol: unknown): InstanciaWidget[] {
  const base = [ENCABEZADO, INDICADORES, ACCESOS];
  if (rol === "administrador") {
    return [...base, PEDIDOS, CONSULTAS];
  }
  if (rol === "editor") {
    return [...base, CONSULTAS];
  }
  if (rol === "ventas") {
    return [...base, PEDIDOS];
  }
  return base;
}

const ESTADOS_PEDIDO: Record<string, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  cotizado: "Cotizado",
  cerrado: "Cerrado",
  descartado: "Descartado",
};

/** Texto de un estado de pedido; los valores desconocidos se muestran tal cual (nunca se inventan). */
export function etiquetaEstadoPedido(valor: unknown): string {
  if (typeof valor !== "string" || valor === "") {
    return "—";
  }
  return Object.hasOwn(ESTADOS_PEDIDO, valor) ? (ESTADOS_PEDIDO[valor] ?? valor) : valor;
}

/** Número para una tarjeta. `null` significa «no disponible» y se distingue del cero. */
export function formatoCantidad(valor: number | null): string {
  return valor === null ? "—" : valor.toLocaleString("es-PE");
}

export function textoBorradores(cantidad: number): string {
  if (cantidad === 0) {
    return "Ninguno en borrador";
  }
  return cantidad === 1 ? "1 sin publicar" : `${cantidad} sin publicar`;
}

export function textoNuevos(cantidad: number): string {
  if (cantidad === 0) {
    return "Ninguno nuevo";
  }
  return cantidad === 1 ? "1 nuevo" : `${cantidad} nuevos`;
}

type ItemPedido = { nombreProducto?: unknown } | null | undefined;

/** «Koala», «Koala y 1 más», «Koala y 3 más», o «—» si el pedido no trae productos. */
export function resumenProductos(items: ItemPedido[] | null | undefined): string {
  const nombres = (items ?? [])
    .map((item) => (typeof item?.nombreProducto === "string" ? item.nombreProducto : ""))
    .filter((nombre) => nombre !== "");
  const [primero, ...resto] = nombres;
  if (primero === undefined) {
    return "—";
  }
  return resto.length === 0 ? primero : `${primero} y ${resto.length} más`;
}
