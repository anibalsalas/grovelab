import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
  GlobalAfterChangeHook,
  Payload,
} from "payload";

import {
  alcanceDeCambio,
  aplicarAlcance,
  revalidarSitio,
  slugsNecesarios,
  type Operacion,
  type SlugsPorColeccion,
} from "./revalidar-sitio.ts";

type DocumentoConSlug = { _status?: string | null; slug?: string | null };

/** Slugs de las colecciones con página de detalle: son las direcciones que hay que invalidar una por una. */
async function leerSlugs(
  payload: Payload,
  colecciones: ReturnType<typeof slugsNecesarios>,
): Promise<SlugsPorColeccion> {
  const entradas = await Promise.all(
    colecciones.map(async (coleccion) => {
      // Sin filtrar por estado: invalidar la dirección de un borrador no cuesta nada.
      const { docs } = await payload.find({
        collection: coleccion,
        pagination: false,
        depth: 0,
        select: { slug: true },
        overrideAccess: true,
      });
      return [coleccion, docs.flatMap((doc) => (doc.slug ? [doc.slug] : []))] as const;
    }),
  );
  return Object.fromEntries(entradas);
}

/**
 * Refresca lo que cambió. Si no se pueden leer los slugs, refresca todo el sitio: más lento,
 * pero nunca deja páginas con contenido viejo.
 */
async function refrescar(entrada: {
  payload: Payload;
  coleccion: string;
  operacion: Operacion;
  doc: DocumentoConSlug;
  anterior?: DocumentoConSlug;
}): Promise<void> {
  try {
    const slugs = await leerSlugs(entrada.payload, slugsNecesarios(entrada.coleccion));
    const alcance = alcanceDeCambio({ ...entrada, slugs });
    if (alcance) {
      await aplicarAlcance(alcance);
    }
  } catch {
    await revalidarSitio();
  }
}

/**
 * Un solo hook para todas las colecciones: la colección que lo dispara llega en `collection`,
 * y `alcanceDeCambio` decide qué páginas se refrescan (ver sus reglas).
 */
const alGuardar: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  collection,
  req,
}) => {
  await refrescar({
    payload: req.payload,
    coleccion: collection.slug,
    operacion: operation === "create" ? "create" : "update",
    doc,
    anterior: previousDoc,
  });
  return doc;
};

const alBorrar: CollectionAfterDeleteHook = async ({ doc, collection, req }) => {
  await refrescar({
    payload: req.payload,
    coleccion: collection.slug,
    operacion: "delete",
    doc,
  });
  return doc;
};

/** Para `hooks` de una colección (se suma a los suyos si ya tiene): `...hooksRevalidar`. */
export const hooksRevalidar: Pick<
  NonNullable<CollectionConfig["hooks"]>,
  "afterChange" | "afterDelete"
> = {
  afterChange: [alGuardar],
  afterDelete: [alBorrar],
};

/** Global (textos del sitio): lo lleva el pie de todas las páginas. */
export const revalidarGlobalAlGuardar: GlobalAfterChangeHook = async ({ doc, req, global }) => {
  await refrescar({
    payload: req.payload,
    coleccion: global.slug,
    operacion: "update",
    doc: {},
  });
  return doc;
};
