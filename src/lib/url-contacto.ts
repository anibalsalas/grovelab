import { normalizarWhatsapp } from "./pedido/normalizar-whatsapp.ts";

/** Número ficticio de las pruebas E2E (`playwright.config.ts`). Nunca es un destino real. */
export const NUMERO_DE_PRUEBA = "51900000000";

/**
 * Número WhatsApp solo servidor, normalizado (solo dígitos, con código de país);
 * no exponer en logs. Devuelve `undefined` si falta o no parece un número válido.
 *
 * En producción de Vercel el número ficticio de pruebas se descarta: sin número
 * válido la función de pedido y los botones de WhatsApp no se muestran, en vez de
 * mandar mensajes a un destinatario que no es de Grovelab.
 */
export function obtenerWhatsAppNumber(): string | undefined {
  const digitos = normalizarWhatsapp(process.env.WHATSAPP_NUMBER?.trim());
  if (!digitos) {
    return undefined;
  }
  if (process.env.VERCEL_ENV === "production" && digitos === NUMERO_DE_PRUEBA) {
    return undefined;
  }
  return digitos;
}

export function enlaceWhatsAppGenerico(): string | null {
  const numero = obtenerWhatsAppNumber();
  return numero ? `https://wa.me/${numero}` : null;
}

export function enlaceWhatsAppConsulta(mensaje: string): string | null {
  const base = enlaceWhatsAppGenerico();
  return base ? `${base}?text=${encodeURIComponent(mensaje)}` : null;
}

export function enlaceWhatsAppInformacion(nombreProducto: string): string | null {
  return enlaceWhatsAppConsulta(`Hola, quiero información sobre ${nombreProducto}`);
}
