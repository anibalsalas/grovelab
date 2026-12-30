import { cache } from "react";

import { conCacheSitio } from "@/lib/cache-sitio.ts";
import { ETIQUETA_ENCABEZADO } from "@/lib/revalidar-sitio.ts";
import { getPayloadClient } from "@/lib/payload-client";
import { reintentarConsulta } from "@/lib/reintentar-consulta.ts";
import { obtenerWhatsAppNumber } from "@/lib/url-contacto.ts";

import { resolverDestino } from "./destino.ts";

/**
 * ¿Existe al menos un WhatsApp al que pueda ir un pedido? Es el número general
 * (`WHATSAPP_NUMBER`) o el de alguna zona publicada y autorizada. Sin destino,
 * la función de pedido no aparece en el sitio (botón «Agregar», contador y
 * `/pedido`), igual que hoy se oculta el botón de WhatsApp.
 *
 * El filtro por `_status` es explícito: la Local API ignora el acceso público.
 */
async function hayZonaConWhatsapp(): Promise<boolean> {
  const payload = await getPayloadClient();
  const { docs } = await reintentarConsulta(() =>
    payload.find({
      collection: "zonas-comerciales",
      where: {
        and: [
          { _status: { equals: "published" } },
          { numeroAutorizado: { equals: true } },
          { whatsapp: { exists: true } },
        ],
      },
      limit: 1,
      pagination: false,
      depth: 0,
      select: {},
    }),
  );
  return docs.length > 0;
}

const hayZonaConWhatsappEnCache = conCacheSitio(
  "hay-zona-whatsapp",
  ETIQUETA_ENCABEZADO,
  hayZonaConWhatsapp,
);

export const hayDestinoPedido = cache(async (): Promise<boolean> => {
  // El número general sale del entorno: no hace falta consultar nada.
  if (resolverDestino({ numeroGeneral: obtenerWhatsAppNumber() })) {
    return true;
  }
  return hayZonaConWhatsappEnCache();
});
