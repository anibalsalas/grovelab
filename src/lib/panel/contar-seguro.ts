import type { CollectionSlug, PayloadRequest, Where } from "payload";

/**
 * Cuenta documentos con los permisos de quien mira el panel (`overrideAccess: false` y su usuario).
 * Si la consulta falla devuelve `null` («no disponible»), que el dashboard distingue del cero; el
 * error se registra sin datos personales (solo la colección).
 */
export async function contarSeguro(
  req: PayloadRequest,
  collection: CollectionSlug,
  where?: Where,
): Promise<number | null> {
  try {
    const { totalDocs } = await req.payload.count({
      collection,
      ...(where ? { where } : {}),
      overrideAccess: false,
      user: req.user,
    });
    return totalDocs;
  } catch {
    req.payload.logger.error(`No se pudo contar «${collection}» para el panel de control.`);
    return null;
  }
}

/** Fecha corta en hora de Lima, p. ej. «19 dic 2026». */
export function fechaCorta(valor: unknown): string {
  const fecha = typeof valor === "string" || typeof valor === "number" ? new Date(valor) : null;
  if (!fecha || Number.isNaN(fecha.getTime())) {
    return "—";
  }
  return fecha.toLocaleDateString("es-PE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "America/Lima",
  });
}
