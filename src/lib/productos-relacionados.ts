import type { Payload, Where } from "payload";

import type { ProductoCatalogo, RelacionCatalogo } from "./catalogo-productos.ts";
import { primeraImagen } from "./medio-populado.ts";
import type { Producto } from "@/payload-types";

export const MAXIMO_RELACIONADOS = 4;
/** Candidatos que se leen antes de elegir los mejores; el catálogo previsto es de ≈ 70 productos. */
const CANDIDATOS = 12;

type RelacionPoblada = { id: number; slug: string; nombre: string };

function relacionPoblada(valor: unknown): RelacionPoblada | null {
  if (valor && typeof valor === "object" && "id" in valor && "slug" in valor) {
    return valor as RelacionPoblada;
  }
  return null;
}

function relaciones(valores: Producto["cultivos"]): RelacionPoblada[] {
  return (valores ?? [])
    .map(relacionPoblada)
    .filter((r): r is RelacionPoblada => r !== null);
}

/** Datos mínimos de una tarjeta de catálogo a partir de un producto de Payload (depth ≥ 1). */
function aTarjetaCatalogo(doc: Producto): ProductoCatalogo {
  const categoria = relacionPoblada(doc.categoria);
  const medio = primeraImagen(doc.galeria);
  const recortar = (r: RelacionPoblada): RelacionCatalogo => ({
    slug: r.slug,
    nombre: r.nombre,
  });
  return {
    id: doc.id,
    slug: doc.slug,
    nombre: doc.nombre,
    resumen: doc.resumen ?? null,
    ingredienteActivo: doc.ingredienteActivo ?? null,
    categoria: categoria
      ? { slug: categoria.slug, nombre: categoria.nombre, orden: 0 }
      : null,
    cultivos: relaciones(doc.cultivos).map(recortar),
    plagas: relaciones(doc.plagas).map(recortar),
    imagen: medio
      ? {
          url: medio.url ?? "",
          alt: medio.alt,
          width: medio.width,
          height: medio.height,
        }
      : null,
  };
}

/**
 * Productos para «Te puede interesar»: comparten cultivo y, en segundo lugar, categoría.
 * Primero los que comparten más cultivos con el actual. Solo publicados (acceso público).
 */
export async function cargarProductosRelacionados(
  payload: Payload,
  producto: Producto,
): Promise<ProductoCatalogo[]> {
  const idsCultivo = relaciones(producto.cultivos).map((c) => c.id);
  const categoria = relacionPoblada(producto.categoria);

  const criterios: Where[] = [
    ...(idsCultivo.length > 0 ? [{ cultivos: { in: idsCultivo } }] : []),
    ...(categoria ? [{ categoria: { equals: categoria.id } }] : []),
  ];
  if (criterios.length === 0) {
    return [];
  }

  // Solo lo que usa la tarjeta, sin paginar (la paginación suma un conteo) y con un tope de
  // candidatos: antes eran 24 productos completos para mostrar 4 (1,6 s → 0,5 s, plan 05).
  const resultado = await payload.find({
    overrideAccess: false,
    collection: "productos",
    limit: CANDIDATOS,
    pagination: false,
    sort: "nombre",
    where: {
      and: [{ id: { not_equals: producto.id } }, { or: criterios }],
    },
    depth: 1,
    select: {
      nombre: true,
      slug: true,
      categoria: true,
      cultivos: true,
      galeria: true,
    },
    populate: {
      categorias: { nombre: true, slug: true },
      cultivos: { slug: true },
    },
  });

  const propios = new Set(idsCultivo);
  const puntaje = (doc: Producto): number =>
    relaciones(doc.cultivos).filter((c) => propios.has(c.id)).length * 2 +
    (categoria && relacionPoblada(doc.categoria)?.id === categoria.id ? 1 : 0);

  // `select` deja solo parte de los campos: se tratan como un `Producto` porque
  // `aTarjetaCatalogo` y `puntaje` solo leen los que se pidieron arriba.
  return (resultado.docs as unknown as Producto[])
    .map((doc) => ({ doc, puntos: puntaje(doc) }))
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, MAXIMO_RELACIONADOS)
    .map(({ doc }) => aTarjetaCatalogo(doc));
}
