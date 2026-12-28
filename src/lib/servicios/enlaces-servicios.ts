import { urlWhatsapp, type Destino } from "@/lib/pedido/destino.ts";

/** A dónde lleva un botón de consulta: WhatsApp con mensaje, o el formulario de contacto. */
export type EnlaceConsulta = {
  href: string;
  /** `true` cuando abre WhatsApp en otra pestaña. */
  externo: boolean;
};

export const RUTA_CONTACTO = "/contacto";

export function mensajeGeneral(): string {
  return "Hola, quiero solicitar asesoría sobre los servicios de Grovelab.";
}

export function mensajeServicio(titulo: string): string {
  return `Hola, quiero consultar sobre el servicio «${titulo}» de Grovelab.`;
}

export function mensajePublico(titulo: string, perfil: string): string {
  return `Hola, quiero consultar sobre el servicio «${titulo}» de Grovelab. Mi perfil: ${perfil}.`;
}

/**
 * Enlace `wa.me` con el mensaje codificado. Sin destino (no hay WhatsApp configurado)
 * cae al formulario de contacto: el botón nunca queda roto.
 */
export function crearEnlaceConsulta(destino: Destino | null, mensaje: string): EnlaceConsulta {
  if (!destino) {
    return { href: RUTA_CONTACTO, externo: false };
  }
  return { href: urlWhatsapp(destino, mensaje), externo: true };
}
