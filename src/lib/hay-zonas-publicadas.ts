import { cache } from "react";

import { conCacheSitio } from "@/lib/cache-sitio.ts";
import { ETIQUETA_ENCABEZADO } from "@/lib/revalidar-sitio.ts";
import { getPayloadClient } from "@/lib/payload-client";
import { reintentarConsulta } from "@/lib/reintentar-consulta.ts";

/**
 * Indica si existe al menos una zona comercial publicada. Mientras no haya
 * ninguna, `/zonas-comerciales` responde 404 y el enlace «Zonas» no aparece en
 * el menú, el sitemap ni los botones (misma regla que Cultivos).
 *
 * El filtro por `_status` es explícito: la Local API ignora el acceso público.
 */
async function consultar(): Promise<boolean> {
  const payload = await getPayloadClient();
  // `find` con un solo resultado y sin campos: más liviano que `count` (medido, plan 05).
  const { docs } = await reintentarConsulta(() =>
    payload.find({
      collection: "zonas-comerciales",
      where: { _status: { equals: "published" } },
      limit: 1,
      pagination: false,
      depth: 0,
      select: {},
    }),
  );
  return docs.length > 0;
}

const consultarEnCache = conCacheSitio("hay-zonas", ETIQUETA_ENCABEZADO, consultar);

export const hayZonasPublicadas = cache(consultarEnCache);
