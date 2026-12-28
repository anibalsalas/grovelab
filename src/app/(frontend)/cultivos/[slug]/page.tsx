import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EncabezadoPagina } from "@/components/ui/encabezado-pagina";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import { Migas } from "@/components/ui/migas";
import { TarjetaProducto } from "@/components/ui/tarjeta-producto";
import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { clasesMain, idContenidoPrincipal } from "@/lib/clases-sitio";
import { obtenerCultivoPorSlug } from "@/lib/cultivos/obtener-cultivo-por-slug.ts";
import { descripcionSeo, tituloSeo } from "@/lib/metadatos-seo.ts";
import { medioPopulado, primeraImagen } from "@/lib/medio-populado.ts";
import { nombreTransicionCultivo } from "@/lib/nombres-transicion.ts";
import { openGraphBase } from "@/lib/open-graph-base.ts";
import { getPayloadClient } from "@/lib/payload-client";
import { slugsPublicados } from "@/lib/slugs-publicados.ts";
import listado from "@/styles/listado.module.css";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return slugsPublicados("cultivos");
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cultivo = await obtenerCultivoPorSlug(slug);
  if (!cultivo) {
    return { title: "Cultivo no encontrado" };
  }
  const datosSeo = { tipo: "cultivo" as const, nombre: cultivo.nombre, resumen: cultivo.resumen };
  const foto = medioPopulado(cultivo.imagen);
  return {
    title: tituloSeo(datosSeo),
    description: descripcionSeo(datosSeo),
    openGraph: foto?.url
      ? { ...openGraphBase, images: [{ url: foto.url, alt: foto.alt?.trim() || cultivo.nombre }] }
      : undefined,
  };
}

export default async function CultivoPage({ params }: PageProps) {
  const { slug } = await params;
  const payload = await getPayloadClient();

  const cultivo = await obtenerCultivoPorSlug(slug);
  if (!cultivo) {
    notFound();
  }

  const productosResult = await payload.find({
    overrideAccess: false,
    collection: "productos",
    limit: 50,
    where: {
      cultivos: {
        in: [cultivo.id],
      },
    },
    depth: 1,
  });

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={clasesMain}>
        <Migas
          items={[
            { etiqueta: "Cultivos", href: "/cultivos" },
            { etiqueta: cultivo.nombre },
          ]}
        />

        <div className="mt-6">
          <EncabezadoPagina
            titulo={cultivo.nombre}
            descripcion={cultivo.resumen ?? undefined}
            nombreTransicion={nombreTransicionCultivo(cultivo.slug)}
          />
        </div>

        <section className="mt-10" aria-labelledby="productos-cultivo">
          <h2 id="productos-cultivo" className="font-titular text-xl text-marca">
            Productos para este cultivo
          </h2>

          {productosResult.docs.length === 0 ? (
            <EstadoVacio
              titulo="Sin productos"
              mensaje="Aún no hay productos publicados para este cultivo."
              enlace={{ href: "/productos", etiqueta: "Ver catálogo" }}
            />
          ) : (
            <ul className={`mt-6 ${listado.gridListado}`}>
              {productosResult.docs.map((producto, indice) => {
                const categoria =
                  typeof producto.categoria === "object" && producto.categoria
                    ? producto.categoria.nombre
                    : null;
                const medio = primeraImagen(producto.galeria);
                return (
                  <li key={producto.id}>
                    <TarjetaProducto
                      slug={producto.slug}
                      nombre={producto.nombre}
                      resumen={producto.resumen}
                      categoria={categoria}
                      // Primera fila (hasta 3 columnas en escritorio) sin carga diferida; solo la
                      // primera tarjeta sube su prioridad de descarga (candidata a LCP, plan 08 F3-T01).
                      carga={indice === 0 ? "alta" : indice < 3 ? "inmediata" : undefined}
                      imagen={
                        medio
                          ? {
                              url: medio.url ?? "",
                              alt: medio.alt,
                              width: medio.width,
                              height: medio.height,
                            }
                          : null
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </TransicionPagina>
  );
}
