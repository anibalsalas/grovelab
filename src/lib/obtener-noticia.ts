import { cache } from "react";

import { getPayloadClient } from "@/lib/payload-client";

/**
 * Noticia publicada por slug, para la ficha. `cache` lo comparte entre `generateMetadata`
 * y la página: una sola consulta por visita (plan 08, F2-T02; antes eran dos).
 * `overrideAccess: false`: la Local API ignora el acceso público por defecto y mostraría borradores.
 */
export const obtenerNoticiaPorSlug = cache(async (slug: string) => {
  const payload = await getPayloadClient();
  const resultado = await payload.find({
    overrideAccess: false,
    collection: "noticias",
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    depth: 0,
  });
  return resultado.docs[0] ?? null;
});
