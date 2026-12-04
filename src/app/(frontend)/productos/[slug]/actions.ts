"use server";

import { z } from "zod";

import { getPayloadClient } from "@/lib/payload-client";
import { resolverDestino, urlWhatsapp } from "@/lib/pedido/destino.ts";
import { LIMITE_FILAS, esquemaFilaPedido } from "@/lib/pedido/esquema.ts";
import { leerProductosPedido } from "@/lib/pedido/productos-pedido.ts";
import {
  consolidarItems,
  construirEnlaceProducto,
  construirMensajeProducto,
} from "@/lib/pedido/solicitud-producto.ts";
import { obtenerWhatsAppNumber } from "@/lib/url-contacto.ts";

const PEDIDOS_GUARDADOS_POR_HORA = 200;
const UNA_HORA_MS = 60 * 60 * 1000;

const esquemaSolicitud = z.object({
  slug: esquemaFilaPedido.shape.slug,
  items: z
    .array(esquemaFilaPedido.pick({ presentacion: true, cantidad: true }))
    .min(1, "Agrega al menos una presentación a tu pedido.")
    .max(LIMITE_FILAS),
});

export type ResultadoSolicitudProducto =
  | { ok: true; url: string; numero: number | null }
  | { ok: false; mensaje: string };

/**
 * Pedido rápido desde la ficha: revalida producto y presentaciones contra lo
 * publicado hoy, guarda el pedido sin datos personales (el número de destino lo
 * elige el servidor) y devuelve el enlace `wa.me` con el mensaje ya codificado.
 *
 * Guardar nunca impide que el pedido salga por WhatsApp. No se escribe en logs
 * ningún dato del pedido.
 */
export async function solicitarPedidoProducto(
  entrada: unknown,
): Promise<ResultadoSolicitudProducto> {
  const parseado = esquemaSolicitud.safeParse(entrada);
  if (!parseado.success) {
    return {
      ok: false,
      mensaje:
        parseado.error.issues[0]?.message ??
        "Revisa las presentaciones y las cantidades.",
    };
  }
  const { slug } = parseado.data;
  const items = consolidarItems(slug, parseado.data.items);

  const destino = resolverDestino({ numeroGeneral: obtenerWhatsAppNumber() });
  if (!destino) {
    return {
      ok: false,
      mensaje:
        "El pedido por WhatsApp no está disponible en este momento. Usa «Pedir información».",
    };
  }

  const [producto] = await leerProductosPedido([slug]);
  if (!producto) {
    return {
      ok: false,
      mensaje: "Este producto ya no está disponible para pedir.",
    };
  }
  const invalida = items.find(
    (item) => !producto.presentaciones.includes(item.presentacion),
  );
  if (invalida) {
    return {
      ok: false,
      mensaje: `La presentación ${invalida.presentacion} ya no está disponible. Quítala de tu pedido y vuelve a intentar.`,
    };
  }

  const payload = await getPayloadClient();
  const haceUnaHora = new Date(Date.now() - UNA_HORA_MS).toISOString();
  let numero: number | null = null;
  try {
    const recientes = await payload.count({
      collection: "pedidos",
      where: { createdAt: { greater_than: haceUnaHora } },
    });
    if (recientes.totalDocs < PEDIDOS_GUARDADOS_POR_HORA) {
      const creado = await payload.create({
        collection: "pedidos",
        data: {
          items: items.map((item) => ({
            producto: producto.id,
            nombreProducto: producto.nombre,
            presentacion: item.presentacion,
            cantidad: item.cantidad,
          })),
          estado: "nuevo",
          destino: destino.tipo,
          aceptoPolitica: false,
        },
        overrideAccess: true,
      });
      numero = creado.id;
    }
  } catch (error) {
    // Solo el tipo de error: el contenido puede traer datos del pedido.
    console.error(
      "[pedido] no se pudo guardar el pedido:",
      error instanceof Error ? error.name : "error",
    );
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const mensaje = construirMensajeProducto({
    nombre: producto.nombre,
    enlace: construirEnlaceProducto(base, producto.slug),
    items,
    numeroPedido: numero ?? undefined,
  });

  return { ok: true, url: urlWhatsapp(destino, mensaje), numero };
}
