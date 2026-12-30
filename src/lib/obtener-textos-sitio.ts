import { cache } from "react";

import type { TextosSitio } from "@/payload-types";
import { conCacheSitio } from "@/lib/cache-sitio.ts";
import { ETIQUETA_ENCABEZADO } from "@/lib/revalidar-sitio.ts";
import { getPayloadClient } from "@/lib/payload-client";

async function leerTextosSitio(): Promise<TextosSitio> {
  const payload = await getPayloadClient();
  return payload.findGlobal({ slug: "textos-sitio", depth: 0 });
}

/**
 * Lectura directa de la base. Para las acciones de servidor (contacto y pedido), que con
 * esto deciden si se guardan datos personales (¿hay política de privacidad publicada?):
 * ahí no se acepta un dato guardado hasta una hora.
 */
export const obtenerTextosSitio = cache(leerTextosSitio);

const leerTextosSitioEnCache = conCacheSitio("textos-sitio", ETIQUETA_ENCABEZADO, leerTextosSitio);

/**
 * Para pintar páginas, encabezado y pie: guardada entre peticiones y renovada al guardar
 * en el panel (plan 05). No usarla en acciones de servidor.
 */
export const obtenerTextosSitioPublico = cache(leerTextosSitioEnCache);

export function certificacionesPublicadas(
  textos: TextosSitio,
): { etiqueta: string; valor: string }[] {
  const filas = textos.certificaciones ?? [];
  return filas
    .filter((fila) => fila.confirmada && fila.etiqueta?.trim() && fila.valor?.trim())
    .map((fila) => ({
      etiqueta: fila.etiqueta.trim(),
      valor: fila.valor.trim(),
    }));
}

export function serviciosLeadPublico(textos: TextosSitio): string {
  const lead = textos.serviciosLead?.trim();
  if (lead) {
    return lead;
  }
  return "Servicios de importación, asesoría técnica y registro de productos para el agro, para acompañar a tu cultivo desde el insumo hasta su aplicación.";
}

export function serviciosPublicados(
  textos: TextosSitio,
): { titulo: string; descripcion: string | null }[] {
  const items = textos.servicios ?? [];
  return items
    .filter((item) => item.titulo?.trim())
    .map((item) => ({
      titulo: item.titulo.trim(),
      descripcion: item.descripcion?.trim() || null,
    }));
}

export function politicaPrivacidadPublica(textos: TextosSitio): string | null {
  const texto = textos.textoPoliticaPrivacidad?.trim();
  return texto && texto.length > 0 ? texto : null;
}
