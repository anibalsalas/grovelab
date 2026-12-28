import { unstable_cache } from "next/cache";

import { ETIQUETA_ENCABEZADO, ETIQUETA_PEDIDO } from "./revalidar-sitio.ts";

type Etiqueta = typeof ETIQUETA_ENCABEZADO | typeof ETIQUETA_PEDIDO;

/** Respaldo si falla un refresco al guardar: el dato se renueva solo cada hora. */
const SEGUNDOS_DE_RESPALDO = 3600;

/**
 * Guarda entre peticiones el resultado de una lectura de datos que casi nunca cambia
 * (encabezado, pie, listas de /pedido). Sin esto, cada visita a una página dinámica, y el
 * layout compartido, repetían ~6 consultas a la base antes de poder responder (plan 05).
 *
 * Se invalida al guardar en el panel (etiqueta: `ETIQUETA_ENCABEZADO` para lo que usan el
 * encabezado y el pie, es decir, todas las páginas; `ETIQUETA_PEDIDO` para lo que solo lee
 * /pedido) y por tiempo.
 * `unstable_cache` figura como reemplazado por `use cache` en Next 16, pero esa directiva
 * exige Cache Components, desactivado mientras el panel sea Payload 3.92.0 (ver AGENTS.md).
 *
 * La función no puede leer `cookies()` ni `headers()`. Solo para lecturas públicas y
 * serializables; los datos personales y las comprobaciones de las acciones de servidor
 * no pasan por aquí.
 */
export function conCacheSitio<Argumentos extends unknown[], Resultado>(
  clave: string,
  etiqueta: Etiqueta,
  lectura: (...argumentos: Argumentos) => Promise<Resultado>,
): (...argumentos: Argumentos) => Promise<Resultado> {
  return unstable_cache(lectura, ["sitio", clave], {
    tags: [etiqueta],
    revalidate: SEGUNDOS_DE_RESPALDO,
  });
}
