/**
 * Campos de `openGraph` comunes a todo el sitio. Next fusiona `openGraph` de forma
 * superficial entre layout y página (lo reemplaza entero, no campo por campo): una
 * ficha que agrega su propia imagen real debe volver a incluir estos campos o pierde
 * `siteName`, `locale` y `type` (plan 08, F2-T04).
 */
export const openGraphBase = {
  locale: "es_PE",
  type: "website" as const,
  siteName: "Grovelab",
};
