import { getPayloadClient } from "@/lib/payload-client";

type ColeccionConSlug = "productos" | "cultivos" | "noticias";

/**
 * Slugs publicados de una colección, para `generateStaticParams` (plan 05) y el
 * sitemap (plan 08, F1-T02: `updatedAt` da el `lastModified` real de cada ficha).
 * `overrideAccess: false`: la Local API ignora el acceso público por defecto y devolvería borradores.
 *
 * Si la base no responde durante el build, devuelve `[]` en lugar de romperlo: las páginas
 * se generan entonces en la primera visita y quedan guardadas igual (`dynamicParams` activo).
 */
export async function slugsPublicados(
  coleccion: ColeccionConSlug,
): Promise<{ slug: string; updatedAt: string }[]> {
  try {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      overrideAccess: false,
      collection: coleccion,
      pagination: false,
      depth: 0,
      select: { slug: true, updatedAt: true },
    });
    return docs.flatMap((doc) =>
      doc.slug ? [{ slug: doc.slug, updatedAt: doc.updatedAt }] : [],
    );
  } catch (error) {
    // Solo el tipo de error: no se escribe nada de la conexión.
    console.error(
      `[build] no se pudieron leer los slugs de ${coleccion}:`,
      error instanceof Error ? error.name : "error",
    );
    return [];
  }
}
