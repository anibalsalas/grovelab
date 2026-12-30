import { headers } from "next/headers";
import type { Payload } from "payload";
import { cache } from "react";

import { esAdministradorOEditor } from "@/lib/acceso-contenido";

/**
 * Usuario de la petición en curso para las celdas del listado, que Payload no recibe con `user`.
 * `cache` de React lo resuelve una sola vez por petición, no una vez por fila.
 */
export const usuarioDeLaPeticion = cache(async (payload: Payload) => {
  const { user } = await payload.auth({ headers: await headers() });
  return user;
});

/** ¿Puede esta persona editar el contenido del catálogo y del sitio (administrador o editor)? */
export async function puedeEditarContenido(payload: Payload): Promise<boolean> {
  return esAdministradorOEditor(await usuarioDeLaPeticion(payload));
}
