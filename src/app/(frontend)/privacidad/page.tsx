import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { EncabezadoPagina } from "@/components/ui/encabezado-pagina";
import { clasesMain, idContenidoPrincipal } from "@/lib/clases-sitio";
import {
  obtenerTextosSitioPublico,
  politicaPrivacidadPublica,
} from "@/lib/obtener-textos-sitio.ts";
import institucional from "@/styles/institucional.module.css";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Cómo Grovelab recopila, usa y protege los datos personales que nos compartes al hacer un pedido en la web o al escribirnos por los canales de contacto.",
};

export default async function PrivacidadPage() {
  const textos = await obtenerTextosSitioPublico();
  const politica = politicaPrivacidadPublica(textos);

  if (!politica) {
    notFound();
  }

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={clasesMain}>
        <EncabezadoPagina
          titulo="Política de privacidad"
          descripcion="Cómo tratamos los datos que nos compartes."
        />
        <div className={`mt-8 ${institucional.cuerpoNoticia}`}>{politica}</div>
      </main>
    </TransicionPagina>
  );
}
