import { cache } from "react";

import type { CategoriaCatalogo } from "@/lib/nosotros/contenido-nosotros";
import { medioPopulado } from "@/lib/medio-populado.ts";
import { getPayloadClient } from "@/lib/payload-client";

export type FotoNosotros = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type RecursosNosotros = {
  /** Fotos de cultivo ya cargadas en el panel; ilustran el agro, no son instalaciones propias. */
  fotos: FotoNosotros[];
  categorias: CategoriaCatalogo[];
};

/**
 * Recursos de la página Nosotros que ya existen en el panel: las fotos de los cultivos
 * publicados (las mismas de /cultivos) y las categorías del catálogo. Sin fotos, las
 * secciones se componen solo con tipografía: no se reserva espacio para imágenes.
 */
async function leerRecursos(): Promise<RecursosNosotros> {
  const payload = await getPayloadClient();
  const [cultivos, categorias] = await Promise.all([
    payload.find({
      collection: "cultivos",
      where: {
        and: [{ _status: { equals: "published" } }, { imagen: { exists: true } }],
      },
      sort: "nombre",
      limit: 6,
      depth: 1,
      select: { nombre: true, imagen: true },
    }),
    payload.find({
      collection: "categorias",
      // Filtro explícito: la Local API no aplica el acceso público y vería borradores.
      where: { _status: { equals: "published" } },
      sort: "orden",
      limit: 50,
      depth: 0,
      select: { nombre: true, slug: true },
    }),
  ]);

  const fotos: FotoNosotros[] = [];
  for (const cultivo of cultivos.docs) {
    const medio = medioPopulado(cultivo.imagen);
    if (!medio?.url || !medio.width || !medio.height) continue;
    fotos.push({
      url: medio.url,
      alt: medio.alt?.trim() || `Cultivo de ${cultivo.nombre.toLowerCase()}`,
      width: medio.width,
      height: medio.height,
    });
  }

  return {
    fotos,
    categorias: categorias.docs
      .filter((c) => c.nombre && c.slug)
      .map((c) => ({ nombre: c.nombre, slug: c.slug })),
  };
}

export const obtenerRecursosNosotros = cache(leerRecursos);
