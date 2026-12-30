import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { EncabezadoPedido } from "@/components/pedido/encabezado-pedido";
import { ListaPedido } from "@/components/pedido/lista-pedido";
import {
  contenedorPagina,
  idContenidoPrincipal,
  scrollMargenContenido,
} from "@/lib/clases-sitio";
import {
  obtenerTextosSitioPublico,
  politicaPrivacidadPublica,
} from "@/lib/obtener-textos-sitio.ts";
import { hayDestinoPedido } from "@/lib/pedido/hay-destino-pedido.ts";
import { obtenerOpcionesPedido } from "@/lib/pedido/opciones-pedido.ts";

export const dynamic = "force-dynamic";

// Página de uso personal: no tiene sentido en buscadores ni en el sitemap.
export const metadata: Metadata = {
  title: "Mi pedido",
  robots: { index: false, follow: false },
};

export default async function PedidoPage() {
  // Sin ningún WhatsApp de destino la función de pedido no existe en el sitio.
  if (!(await hayDestinoPedido())) {
    notFound();
  }

  const [textos, { zonas, cultivos }] = await Promise.all([
    obtenerTextosSitioPublico(),
    obtenerOpcionesPedido(),
  ]);

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={scrollMargenContenido}>
        <EncabezadoPedido />

        <div className={contenedorPagina}>
          <ListaPedido
            zonas={zonas}
            cultivos={cultivos}
            conPolitica={politicaPrivacidadPublica(textos) !== null}
          />
        </div>
      </main>
    </TransicionPagina>
  );
}
