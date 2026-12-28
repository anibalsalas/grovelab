import type { TextField } from "payload";

import { slugificar } from "./slugificar.ts";

type EntradaSlug = {
  /** Lo que llega en el campo: `undefined` si la petición no lo trae. */
  valor: unknown;
  /** Nombre del documento (el que llega, o el guardado si no llega). */
  nombre: unknown;
  operacion: string | undefined;
};

function hayTexto(valor: unknown): valor is string {
  return typeof valor === "string" && valor.trim() !== "";
}

/**
 * Decide el slug que se guarda. Devuelve `undefined` cuando no hay que tocar nada.
 * - Lo escrito a mano se limpia (sin tildes, minúsculas, guiones).
 * - Si está vacío se genera desde el nombre.
 * - Una actualización que no trae el campo no lo toca: renombrar un producto no cambia su URL.
 */
export function resolverSlug({ valor, nombre, operacion }: EntradaSlug): string | undefined {
  if (valor === undefined && operacion === "update") {
    return undefined;
  }
  if (hayTexto(valor)) {
    return slugificar(valor);
  }
  if (hayTexto(nombre)) {
    return slugificar(nombre);
  }
  return undefined;
}

const DESCRIPCION =
  "Es la dirección de la página. Déjalo vacío y se genera solo desde el nombre. Si el contenido ya está publicado, no lo cambies.";

/**
 * Campo `slug` compartido por las colecciones del catálogo.
 * Sigue siendo obligatorio y único en la base; en el panel se puede dejar vacío porque el hook lo completa.
 * `ancho` (p. ej. `"50%"`) es para colocarlo en una columna de un `row`; no cambia el esquema.
 */
export function campoSlug(descripcionExtra?: string, ancho?: string): TextField {
  return {
    name: "slug",
    type: "text",
    label: "Slug",
    required: true,
    unique: true,
    index: true,
    admin: {
      description: descripcionExtra ? `${descripcionExtra} ${DESCRIPCION}` : DESCRIPCION,
      // `width` solo funciona dentro de un `row` (columnas del formulario del panel).
      ...(ancho ? { width: ancho } : {}),
    },
    hooks: {
      beforeValidate: [
        ({ value, siblingData, originalDoc, operation }) =>
          resolverSlug({
            valor: value,
            nombre:
              (siblingData as { nombre?: unknown } | undefined)?.nombre ??
              (originalDoc as { nombre?: unknown } | undefined)?.nombre,
            operacion: operation,
          }),
      ],
    },
    // Sin esto, el formulario del panel rechazaría el slug vacío antes de que el hook lo complete.
    validate: (valor, { siblingData }) =>
      hayTexto(valor) || hayTexto((siblingData as { nombre?: unknown } | undefined)?.nombre)
        ? true
        : "Escribe el nombre o el slug.",
  };
}
