import type { CollectionBeforeValidateHook } from "payload";
import { ValidationError } from "payload";

/**
 * Los borradores de Payload no validan los campos obligatorios: es lo que permite guardar un trabajo a medias
 * (una tabla de dosis sin terminar, una noticia sin cuerpo). El efecto secundario es que «Guardar borrador»
 * también acepta un registro **sin nombre**, que luego aparece en el listado como «49» y no se sabe qué es.
 *
 * Este hook pide solo la identidad (el nombre o el título) en los borradores; publicar sigue exigiendo todos los
 * obligatorios con la validación nativa. Va con extensión `.ts` en los imports que lo usan porque lo carga el CLI
 * de Payload (como el resto de `collections/`). Plan 07, D16.
 */

type Entrada = {
  data: Record<string, unknown> | undefined;
  originalDoc: Record<string, unknown> | undefined;
  /** Campo que identifica al documento: `nombre` o `titulo`. */
  campo: string;
};

function hayTexto(valor: unknown): boolean {
  return typeof valor === "string" && valor.trim() !== "";
}

/**
 * ¿Es un borrador al que le falta la identidad? El estado sale de lo que llega o, si no llega, del documento guardado;
 * el valor, igual (una actualización que no trae el campo no lo borra, así que se mira el guardado).
 */
export function borradorSinIdentidad({ data, originalDoc, campo }: Entrada): boolean {
  if (!data) {
    return false;
  }
  const estado = data._status ?? originalDoc?._status;
  if (estado !== "draft") {
    return false;
  }
  const valor = Object.hasOwn(data, campo) ? data[campo] : originalDoc?.[campo];
  return !hayTexto(valor);
}

/**
 * `beforeValidate` de la colección: rechaza el borrador sin `campo` con el error en ese campo del formulario.
 * `etiqueta` es el nombre que ve quien edita («Nombre», «Título»); con la traducción de `req.t` el aviso sale
 * igual que el de la validación nativa («El siguiente campo es inválido: Nombre»).
 */
export function exigirIdentidadEnBorrador(campo: string, etiqueta: string): CollectionBeforeValidateHook {
  return ({ data, originalDoc, operation, collection, req }) => {
    if (operation !== "create" && operation !== "update") {
      return data;
    }
    if (borradorSinIdentidad({ data, originalDoc: originalDoc as Record<string, unknown> | undefined, campo })) {
      throw new ValidationError(
        {
          collection: collection.slug,
          errors: [{ label: etiqueta, path: campo, message: "Este campo es obligatorio." }],
          req,
        },
        req.t,
      );
    }
    return data;
  };
}
