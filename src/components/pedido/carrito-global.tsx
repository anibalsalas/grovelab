import {
  obtenerTextosSitioPublico,
  politicaPrivacidadPublica,
} from "@/lib/obtener-textos-sitio.ts";
import { hayDestinoPedido } from "@/lib/pedido/hay-destino-pedido.ts";
import { obtenerOpcionesPedido } from "@/lib/pedido/opciones-pedido.ts";

import { AvisoCarrito } from "./aviso-carrito";
import { CarritoLateral } from "./carrito-lateral";

/**
 * Carrito único del sitio, montado una vez en el layout: el drawer «Mi pedido» y el aviso al
 * agregar. Igual que el botón de la cabecera, no existe si no hay ningún WhatsApp de destino.
 * Zonas, cultivos y política salen de las mismas lecturas (con caché) que usa `/pedido`.
 */
export async function CarritoGlobal() {
  if (!(await hayDestinoPedido())) {
    return null;
  }
  const [textos, { zonas, cultivos }] = await Promise.all([
    obtenerTextosSitioPublico(),
    obtenerOpcionesPedido(),
  ]);

  return (
    <>
      <CarritoLateral
        zonas={zonas}
        cultivos={cultivos}
        conPolitica={politicaPrivacidadPublica(textos) !== null}
      />
      <AvisoCarrito />
    </>
  );
}
