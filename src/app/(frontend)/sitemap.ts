import type { MetadataRoute } from "next";

import {
  obtenerTextosSitioPublico,
  politicaPrivacidadPublica,
} from "@/lib/obtener-textos-sitio.ts";
import { hayCultivosPublicados } from "@/lib/hay-cultivos-publicados.ts";
import { hayZonasPublicadas } from "@/lib/hay-zonas-publicadas.ts";
import { getPayloadClient } from "@/lib/payload-client";

// Sin esto Next genera el sitemap una sola vez al compilar y no ve las
// noticias ni los cultivos publicados después.
/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

const rutasEstaticas = [
  "",
  "/productos",
  "/nosotros",
  "/servicios",
  "/noticias",
  "/contacto",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const ahora = new Date();

  const payload = await getPayloadClient();
  const [textos, noticias, hayCultivos, hayZonas] = await Promise.all([
    obtenerTextosSitioPublico(),
    payload.find({
      overrideAccess: false,
      collection: "noticias",
      limit: 500,
      depth: 0,
      sort: "-fecha",
    }),
    hayCultivosPublicados(),
    hayZonasPublicadas(),
  ]);

  // Cultivos y Zonas solo se listan si hay algo publicado (si no, la ruta es 404).
  const rutas: string[] = [...rutasEstaticas];
  if (hayCultivos) {
    rutas.push("/cultivos");
  }
  if (hayZonas) {
    rutas.push("/zonas-comerciales");
  }

  const entradas: MetadataRoute.Sitemap = rutas.map((ruta) => ({
    url: `${base}${ruta}`,
    lastModified: ahora,
    changeFrequency: ruta === "" ? "weekly" : "monthly",
    priority: ruta === "" ? 1 : 0.7,
  }));

  if (politicaPrivacidadPublica(textos)) {
    entradas.push({
      url: `${base}/privacidad`,
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.3,
    });
  }

  for (const noticia of noticias.docs) {
    entradas.push({
      url: `${base}/noticias/${noticia.slug}`,
      lastModified: noticia.updatedAt ? new Date(noticia.updatedAt) : ahora,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entradas;
}
