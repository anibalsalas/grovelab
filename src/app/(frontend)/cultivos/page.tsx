import type { Metadata } from "next";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { ConsultaCultivoProvider } from "@/components/cultivos/consulta-cultivo";
import { CreditosFotos } from "@/components/cultivos/creditos-fotos";
import { CtaCultivos } from "@/components/cultivos/cta-cultivos";
import { DestacadosCultivos } from "@/components/cultivos/destacados-cultivos";
import { ExploradorCultivos } from "@/components/cultivos/explorador-cultivos";
import { HeroCultivos, type FotoHero } from "@/components/cultivos/hero-cultivos";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import {
  anchoContenedor,
  idContenidoPrincipal,
  scrollMargenContenido,
} from "@/lib/clases-sitio";
import { cargarCatalogoCultivos } from "@/lib/cultivos/cargar-catalogo-cultivos.ts";
import {
  CULTIVOS_PRIORITARIOS,
  MENSAJE_CONSULTA_GENERAL,
  cultivosDestacados,
} from "@/lib/cultivos/catalogo-cultivos.ts";
import { getPayloadClient } from "@/lib/payload-client";
import { enlaceWhatsAppConsulta } from "@/lib/url-contacto.ts";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Productos por cultivo",
  description:
    "Encuentra los productos Grovelab publicados para tu cultivo, como palto, arándano y vid, o consulta directamente con un especialista por WhatsApp.",
};

export default async function CultivosPage() {
  const payload = await getPayloadClient();
  const cultivos = await cargarCatalogoCultivos(payload);

  if (cultivos.length === 0) {
    return (
      <TransicionPagina>
        <main id={idContenidoPrincipal} className={scrollMargenContenido}>
          <div className={`${anchoContenedor} py-10 sm:py-12`}>
            <EstadoVacio
              titulo="Sin cultivos publicados"
              mensaje="Aún no hay cultivos en el catálogo."
              enlace={{ href: "/contacto", etiqueta: "Contactar" }}
            />
          </div>
        </main>
      </TransicionPagina>
    );
  }

  const enlaceGeneral = enlaceWhatsAppConsulta(MENSAJE_CONSULTA_GENERAL);
  const totalConProductos = cultivos.filter((cultivo) => cultivo.totalProductos > 0).length;

  // El mosaico del banner usa las fotografías de los cultivos prioritarios que tengan imagen.
  const fotosHero: FotoHero[] = CULTIVOS_PRIORITARIOS.flatMap((slug) => {
    const cultivo = cultivos.find((candidato) => candidato.slug === slug);
    return cultivo?.imagen
      ? [{ slug: cultivo.slug, nombre: cultivo.nombre, imagen: cultivo.imagen }]
      : [];
  });

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={scrollMargenContenido}>
        <ConsultaCultivoProvider>
          <HeroCultivos
            fotos={fotosHero}
            totalCultivos={cultivos.length}
            totalConProductos={totalConProductos}
            enlaceConsulta={enlaceGeneral}
          />

          <DestacadosCultivos cultivos={cultivosDestacados(cultivos)} />

          <section
            id="catalogo-cultivos"
            aria-labelledby="catalogo-cultivos-titulo"
            className={`${anchoContenedor} scroll-mt-20 py-10 sm:py-12`}
          >
            <header className="mb-6 max-w-prose">
              <p className="text-sm font-medium tracking-wide text-acento uppercase">Catálogo</p>
              <h2
                id="catalogo-cultivos-titulo"
                className="mt-1 font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight text-marca"
              >
                Todos los cultivos
              </h2>
              <p className="mt-2 leading-relaxed text-texto/85">
                «Publicados» se refiere a productos visibles en el catálogo; no indica
                existencias.
              </p>
            </header>
            <ExploradorCultivos cultivos={cultivos} enlaceGeneral={enlaceGeneral} />
          </section>

          <CreditosFotos cultivos={cultivos} />

          <CtaCultivos cultivos={cultivos} enlaceGeneral={enlaceGeneral} />
        </ConsultaCultivoProvider>
      </main>
    </TransicionPagina>
  );
}
