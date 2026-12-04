import { cache } from "react";

import { conCacheSitio } from "@/lib/cache-sitio.ts";
import { ETIQUETA_PEDIDO } from "@/lib/revalidar-sitio.ts";
import { getPayloadClient } from "@/lib/payload-client";

export type OpcionPedido = { slug: string; nombre: string };

async function leerOpciones(): Promise<{
  zonas: OpcionPedido[];
  cultivos: OpcionPedido[];
}> {
  const payload = await getPayloadClient();
  const [zonas, cultivos] = await Promise.all([
    // El filtro por _status es explícito: la Local API ignora el acceso público.
    payload.find({
      collection: "zonas-comerciales",
      where: { _status: { equals: "published" } },
      sort: "orden",
      depth: 0,
      limit: 50,
      pagination: false,
      select: { slug: true, nombre: true },
    }),
    payload.find({
      collection: "cultivos",
      where: { _status: { equals: "published" } },
      sort: "nombre",
      depth: 0,
      limit: 100,
      pagination: false,
      select: { slug: true, nombre: true },
    }),
  ]);
  return {
    zonas: zonas.docs.map(({ slug, nombre }) => ({ slug, nombre })),
    cultivos: cultivos.docs.map(({ slug, nombre }) => ({ slug, nombre })),
  };
}

/**
 * Zonas y cultivos publicados para el formulario de /pedido. Guardadas entre peticiones y
 * renovadas al guardar en el panel (plan 05): cambian poco y cada visita a /pedido las leía de la base.
 * El envío del pedido las vuelve a validar en el servidor (`enviarPedido`).
 */
export const obtenerOpcionesPedido = cache(conCacheSitio("opciones-pedido", ETIQUETA_PEDIDO, leerOpciones));
