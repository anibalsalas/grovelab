import { cache } from "react";

import { getPayloadClient } from "@/lib/payload-client";

/**
 * Producto publicado por slug, para la ficha. `cache` lo comparte entre `generateMetadata`
 * y la página: una sola consulta por visita (antes eran dos).
 *
 * `depth: 1` con `populate` acotado trae de categoría, cultivos y plagas solo lo que la
 * ficha muestra (nombre y slug), en lugar de `depth: 2` completo. Medido (plan 05): 2,3 s →
 * 0,56 s, con los mismos datos en la ficha. Medios (galería, PDFs) sí llegan completos.
 *
 * `overrideAccess: false`: la Local API ignora el acceso público por defecto y mostraría borradores.
 */
export const obtenerProductoPorSlug = cache(async (slug: string) => {
  const payload = await getPayloadClient();
  const resultado = await payload.find({
    overrideAccess: false,
    collection: "productos",
    limit: 1,
    pagination: false,
    where: { slug: { equals: slug } },
    depth: 1,
    populate: {
      categorias: { nombre: true, slug: true },
      cultivos: { nombre: true, slug: true },
      plagas: { nombre: true, slug: true },
    },
  });
  return resultado.docs[0] ?? null;
});
