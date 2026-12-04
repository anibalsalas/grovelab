import { cache } from "react";

import { conCacheSitio } from "@/lib/cache-sitio.ts";
import { ETIQUETA_ENCABEZADO } from "@/lib/revalidar-sitio.ts";
import { getPayloadClient } from "@/lib/payload-client";
import { reintentarConsulta } from "@/lib/reintentar-consulta.ts";

/**
 * Indica si existe al menos un cultivo publicado. Mientras no haya ninguno,
 * los enlaces a `/cultivos` (menú, sitemap, botones) no se muestran, para no
 * llevar al visitante a una página vacía (ver docs/planes/02-sitio-y-catalogo.md).
 *
 * El filtro por `_status` es explícito: la Local API ignora el acceso público
 * por defecto y contaría también los borradores.
 *
 * `cache` evita repetir la consulta cuando el layout y la página la piden en
 * la misma petición.
 */
async function consultar(): Promise<boolean> {
  const payload = await getPayloadClient();
  // `find` con un solo resultado y sin campos: más liviano que `count` (medido, plan 05).
  const { docs } = await reintentarConsulta(() =>
    payload.find({
      collection: "cultivos",
      where: { _status: { equals: "published" } },
      limit: 1,
      pagination: false,
      depth: 0,
      select: {},
    }),
  );
  return docs.length > 0;
}

const consultarEnCache = conCacheSitio("hay-cultivos", ETIQUETA_ENCABEZADO, consultar);

export const hayCultivosPublicados = cache(consultarEnCache);
