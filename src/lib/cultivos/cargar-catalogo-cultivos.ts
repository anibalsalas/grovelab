import type { Payload } from "payload";

import { medioPopulado } from "../medio-populado.ts";
import { enlaceWhatsAppConsulta } from "../url-contacto.ts";
import { mensajeConsultaCultivo, type CultivoCatalogo } from "./catalogo-cultivos.ts";
import { creditosPorCultivo } from "./creditos-fotos.ts";

/**
 * Carga los cultivos publicados con la cantidad real de productos publicados asociados.
 * El conteo sale de las relaciones de los productos (mismo origen que los filtros de /productos),
 * no de un campo propio; «publicado» no significa «con existencias».
 * Lectura con las reglas de acceso públicas de Payload: los borradores no aparecen.
 */
export async function cargarCatalogoCultivos(payload: Payload): Promise<CultivoCatalogo[]> {
  const [cultivos, productos] = await Promise.all([
    payload.find({
      overrideAccess: false,
      collection: "cultivos",
      pagination: false,
      sort: "nombre",
      depth: 1,
    }),
    payload.find({
      overrideAccess: false,
      collection: "productos",
      pagination: false,
      depth: 0,
      select: { cultivos: true },
    }),
  ]);

  const productosPorCultivo = new Map<number, number>();
  for (const producto of productos.docs) {
    const ids = new Set(
      (producto.cultivos ?? []).map((cultivo) =>
        typeof cultivo === "number" ? cultivo : cultivo.id,
      ),
    );
    for (const id of ids) {
      productosPorCultivo.set(id, (productosPorCultivo.get(id) ?? 0) + 1);
    }
  }

  const creditos = creditosPorCultivo();

  return cultivos.docs.map((cultivo) => {
    const medio = medioPopulado(cultivo.imagen);
    return {
      id: cultivo.id,
      slug: cultivo.slug,
      nombre: cultivo.nombre,
      imagen: medio?.url
        ? { url: medio.url, alt: medio.alt, width: medio.width, height: medio.height }
        : null,
      // El crédito solo acompaña a una foto que de verdad se muestra.
      credito: medio?.url ? (creditos.get(cultivo.slug) ?? null) : null,
      totalProductos: productosPorCultivo.get(cultivo.id) ?? 0,
      destacado: Boolean(cultivo.destacado),
      enlaceConsulta: enlaceWhatsAppConsulta(mensajeConsultaCultivo(cultivo.nombre)),
    };
  });
}
