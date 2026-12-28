import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { Migas } from "@/components/ui/migas";
import { formatearFechaNoticia } from "@/lib/formatear-fecha.ts";
import { clasesMain, idContenidoPrincipal } from "@/lib/clases-sitio";
import { descripcionSeo, tituloSeo } from "@/lib/metadatos-seo.ts";
import { obtenerNoticiaPorSlug } from "@/lib/obtener-noticia.ts";
import { slugsPublicados } from "@/lib/slugs-publicados.ts";
import institucional from "@/styles/institucional.module.css";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return slugsPublicados("noticias");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const noticia = await obtenerNoticiaPorSlug(slug);
  if (!noticia) {
    return { title: "Noticia no encontrada" };
  }
  const datosSeo = { tipo: "noticia" as const, nombre: noticia.titulo, resumen: noticia.resumen };
  return {
    title: tituloSeo(datosSeo),
    description: descripcionSeo(datosSeo),
  };
}

export default async function NoticiaPage({ params }: PageProps) {
  const { slug } = await params;
  const noticia = await obtenerNoticiaPorSlug(slug);

  if (!noticia) {
    notFound();
  }

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={clasesMain}>
        <Migas
          items={[
            { etiqueta: "Noticias", href: "/noticias" },
            { etiqueta: noticia.titulo },
          ]}
        />
        <article className="mt-6">
          <time
            dateTime={noticia.fecha}
            className="text-sm font-medium text-texto/70"
          >
            {formatearFechaNoticia(noticia.fecha)}
          </time>
          <h1 className="mt-2 font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight text-marca">
            {noticia.titulo}
          </h1>
          {noticia.resumen ? (
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-texto/90">
              {noticia.resumen}
            </p>
          ) : null}
          <div className={`mt-8 ${institucional.cuerpoNoticia}`}>{noticia.cuerpo}</div>
        </article>
      </main>
    </TransicionPagina>
  );
}
