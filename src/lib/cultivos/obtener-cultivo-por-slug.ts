import { cache } from "react";

import { getPayloadClient } from "@/lib/payload-client";

/**
 * Cultivo publicado por slug, para la ficha. `cache` lo comparte entre `generateMetadata`
 * y la página: una sola consulta por visita (plan 08, F2-T02; antes eran dos).
 * `depth: 1` resuelve `imagen` a un `Medio` completo (antes era `depth: 0`, útil para
 * `og:image` en F2-T04); el resto de la ficha ya solo usa `nombre`, `slug` y `resumen`.
 * `overrideAccess: false`: la Local API ignora el acceso público por defecto y mostraría borradores.
 */
export const obtenerCultivoPorSlug = cache(async (slug: string) => {
  const payload = await getPayloadClient();
  const resultado = await payload.find({
    overrideAccess: false,
    collection: "cultivos",
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    depth: 1,
  });
  return resultado.docs[0] ?? null;
});
