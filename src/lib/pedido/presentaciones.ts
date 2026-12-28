import { PRESENTACION_A_CONSULTAR } from "./esquema.ts";

/**
 * Presentaciones que se pueden elegir al pedir un producto, tal como las cargó Grovelab.
 * Sin ninguna cargada se ofrece «A consultar con el asesor»: nunca una presentación inventada.
 */
export function presentacionesParaPedido(
  presentaciones: readonly { etiqueta?: string | null }[] | null | undefined,
): string[] {
  const etiquetas = (presentaciones ?? [])
    .map((p) => p.etiqueta?.trim() ?? "")
    .filter((etiqueta) => etiqueta !== "");
  return etiquetas.length > 0 ? etiquetas : [PRESENTACION_A_CONSULTAR];
}
