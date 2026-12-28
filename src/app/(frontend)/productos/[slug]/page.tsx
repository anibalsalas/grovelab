import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { NombreCompartido } from "@/components/animacion/nombre-compartido";
import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { RejillaProductos } from "@/components/catalogo/rejilla-productos";
import {
  GaleriaProducto,
  type ImagenGaleria,
} from "@/components/producto/galeria-producto";
import { PedidoProducto } from "@/components/producto/pedido-producto";
import {
  PestanasProducto,
  type Pestana,
} from "@/components/producto/pestanas-producto";
import { BotonEnlace } from "@/components/ui/boton-enlace";
import { Migas } from "@/components/ui/migas";
import {
  TablaComposicion,
  type FilaComposicion,
} from "@/components/ui/tabla-composicion";
import { TablaDosis, type FilaDosis } from "@/components/ui/tabla-dosis";
import { clasesMain, idContenidoPrincipal } from "@/lib/clases-sitio";
import { descripcionSeo, tituloSeo } from "@/lib/metadatos-seo.ts";
import { medioPopulado, primeraImagen } from "@/lib/medio-populado.ts";
import { obtenerProductoPorSlug } from "@/lib/obtener-producto.ts";
import { openGraphBase } from "@/lib/open-graph-base.ts";
import { nombreTransicionProducto } from "@/lib/nombres-transicion.ts";
import { resolverDestino } from "@/lib/pedido/destino.ts";
import { PRESENTACION_A_CONSULTAR } from "@/lib/pedido/esquema.ts";
import { hayDestinoPedido } from "@/lib/pedido/hay-destino-pedido.ts";
import { getPayloadClient } from "@/lib/payload-client";
import { slugsPublicados } from "@/lib/slugs-publicados.ts";
import { cargarProductosRelacionados } from "@/lib/productos-relacionados.ts";
import {
  enlaceWhatsAppInformacion,
  obtenerWhatsAppNumber,
} from "@/lib/url-contacto.ts";
import ficha from "@/styles/ficha-producto.module.css";

function formatearPeso(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

type PageProps = {
  params: Promise<{ slug: string }>;
};

type RelacionNombre = {
  nombre?: string | null;
  slug?: string | null;
};

function nombreRelacion(
  valor: number | RelacionNombre | null | undefined,
): string | null {
  if (!valor || typeof valor === "number") {
    return null;
  }
  return valor.nombre ?? null;
}

function slugRelacion(
  valor: number | RelacionNombre | null | undefined,
): string | null {
  if (!valor || typeof valor === "number") {
    return null;
  }
  return valor.slug ?? null;
}

/** Chips de cultivos o plagas; con `slug` son enlaces. */
function ListaChips({
  etiqueta,
  items,
  hrefDe,
}: {
  etiqueta: "Cultivo" | "Plaga";
  items: (number | RelacionNombre)[];
  hrefDe: (slug: string) => string;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => {
        if (typeof item === "number") {
          return null;
        }
        const slug = slugRelacion(item);
        const nombre = nombreRelacion(item);
        if (!nombre) {
          return null;
        }
        return (
          <li key={slug ?? nombre}>
            {slug ? (
              <Link
                href={hrefDe(slug)}
                className={ficha.chip}
                aria-label={`${etiqueta}: ${nombre}`}
              >
                {nombre}
              </Link>
            ) : (
              <span className={ficha.chip}>{nombre}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const claseEnlaceDocumento =
  "inline-flex min-h-11 items-center gap-2 rounded-m border border-marca/25 px-4 text-sm text-marca hover:bg-marca/5 focus-visible:rounded-m";

export async function generateStaticParams() {
  return slugsPublicados("productos");
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const producto = await obtenerProductoPorSlug(slug);
  if (!producto) {
    return { title: "Producto no encontrado" };
  }
  const datosSeo = {
    tipo: "producto" as const,
    nombre: producto.nombre,
    resumen: producto.resumen,
    categoria: nombreRelacion(producto.categoria),
    cultivosRelacionados: (producto.cultivos ?? []).flatMap((cultivo) => {
      const nombre = nombreRelacion(cultivo);
      return nombre ? [nombre] : [];
    }),
  };
  const foto = primeraImagen(producto.galeria);
  return {
    title: tituloSeo(datosSeo),
    description: descripcionSeo(datosSeo),
    openGraph: foto?.url
      ? { ...openGraphBase, images: [{ url: foto.url, alt: foto.alt?.trim() || producto.nombre }] }
      : undefined,
  };
}

export default async function ProductoPage({ params }: PageProps) {
  const { slug } = await params;
  const producto = await obtenerProductoPorSlug(slug);
  if (!producto) {
    notFound();
  }

  const categoria =
    typeof producto.categoria === "object" && producto.categoria
      ? producto.categoria
      : null;

  const filasDosis: FilaDosis[] = (producto.dosis ?? []).map((fila) => ({
    id: fila.id,
    cultivo: nombreRelacion(fila.cultivo) ?? "—",
    plaga: nombreRelacion(fila.plaga) ?? "—",
    dosis: fila.dosis,
    nota: fila.nota ?? "—",
  }));

  const presentaciones = (producto.presentaciones ?? [])
    .map((p) => ({ id: p.id, etiqueta: p.etiqueta?.trim() ?? "" }))
    .filter((p) => p.etiqueta !== "");

  const filasComposicion: FilaComposicion[] = (producto.composicion ?? [])
    .filter((fila) => fila.elemento && fila.valor)
    .map((fila) => ({
      id: fila.id,
      elemento: fila.elemento as string,
      valor: fila.valor as string,
    }));

  const relacionados = await cargarProductosRelacionados(
    await getPayloadClient(),
    producto,
  );

  const galeria: ImagenGaleria[] = (producto.galeria ?? [])
    .map((item) => medioPopulado(item))
    .filter((medio): medio is NonNullable<typeof medio> => Boolean(medio?.url))
    .map((medio) => ({
      id: medio.id,
      url: medio.url ?? "",
      alt: medio.alt?.trim() || producto.nombre,
    }));

  const fichaTecnica = medioPopulado(producto.fichaTecnica);
  const hojaSeguridad = medioPopulado(producto.hojaSeguridad);

  const whatsapp = enlaceWhatsAppInformacion(producto.nombre);

  // El bloque de pedido reemplaza a las etiquetas de presentaciones (no hay dos listas iguales).
  // Sin presentaciones cargadas se ofrece «A consultar con el asesor», nunca una inventada.
  const puedePedir =
    producto.admitePedido !== false && (await hayDestinoPedido());
  const opcionesPedido =
    presentaciones.length > 0
      ? presentaciones.map((p) => p.etiqueta)
      : [PRESENTACION_A_CONSULTAR];
  // El botón de WhatsApp de la ficha usa el número general; sin él se termina en /pedido (elige zona).
  const solicitudDirecta =
    resolverDestino({ numeroGeneral: obtenerWhatsAppNumber() }) !== null;

  const cultivos = producto.cultivos ?? [];
  const plagas = producto.plagas ?? [];
  const hayCaracteristicas = Boolean(
    producto.ingredienteActivo ||
      producto.formulacion ||
      producto.registroSenasa ||
      plagas.length > 0,
  );

  const pestanas: Pestana[] = [];
  if (hayCaracteristicas) {
    pestanas.push({
      id: "caracteristicas",
      etiqueta: "Características",
      contenido: (
        <div className="grid gap-8">
          {producto.ingredienteActivo ||
          producto.formulacion ||
          producto.registroSenasa ? (
            <dl className="grid gap-5 text-sm sm:grid-cols-2">
              {producto.ingredienteActivo ? (
                <div>
                  <dt className="font-semibold text-marca">Ingrediente activo</dt>
                  <dd className="mt-1">{producto.ingredienteActivo}</dd>
                </div>
              ) : null}
              {producto.formulacion ? (
                <div>
                  <dt className="font-semibold text-marca">Formulación</dt>
                  <dd className="mt-1">{producto.formulacion}</dd>
                </div>
              ) : null}
              {producto.registroSenasa ? (
                <div>
                  <dt className="font-semibold text-marca">Registro SENASA</dt>
                  <dd className="mt-1">{producto.registroSenasa}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
          {plagas.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-marca">Plagas</h3>
              <div className="mt-2">
                <ListaChips
                  etiqueta="Plaga"
                  items={plagas}
                  hrefDe={(s) => `/productos?plaga=${encodeURIComponent(s)}`}
                />
              </div>
            </div>
          ) : null}
        </div>
      ),
    });
  }
  if (filasComposicion.length > 0) {
    pestanas.push({
      id: "composicion",
      etiqueta: "Composición",
      contenido: <TablaComposicion filas={filasComposicion} conTitulo={false} />,
    });
  }
  if (cultivos.length > 0) {
    pestanas.push({
      id: "cultivos",
      etiqueta: "Cultivos",
      contenido: (
        <ListaChips
          etiqueta="Cultivo"
          items={cultivos}
          hrefDe={(s) => `/cultivos/${s}`}
        />
      ),
    });
  }
  if (filasDosis.length > 0) {
    pestanas.push({
      id: "dosis",
      etiqueta: "Dosis recomendadas",
      contenido: <TablaDosis filas={filasDosis} conTitulo={false} />,
    });
  }

  const migas = [
    { etiqueta: "Productos", href: "/productos" },
    ...(categoria
      ? [
          {
            etiqueta: categoria.nombre,
            href: `/productos?categoria=${encodeURIComponent(categoria.slug)}`,
          },
        ]
      : []),
    { etiqueta: producto.nombre },
  ];

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={clasesMain}>
        <Migas items={migas} />

        <AparicionGsap
          className={`mt-6 grid gap-8 ${galeria.length > 0 ? "lg:grid-cols-2 lg:gap-14" : ""}`}
        >
          {galeria.length > 0 ? (
            // Sin `data-aparece`: la foto es el LCP y debe verse sin esperar a JavaScript (su fundido es CSS).
            <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
              <GaleriaProducto imagenes={galeria} nombre={producto.nombre} />
            </div>
          ) : null}

          <div data-aparece className="grid min-w-0 content-start gap-6">
            <header>
              {categoria ? (
                <p className="text-sm font-medium text-acento uppercase">
                  {categoria.nombre}
                </p>
              ) : null}
              <NombreCompartido nombre={nombreTransicionProducto(producto.slug)}>
                <h1 className="mt-1 w-fit font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight text-marca">
                  {producto.nombre}
                </h1>
              </NombreCompartido>
              {producto.resumen ? (
                <p className="mt-3 max-w-prose leading-relaxed text-texto/90">
                  {producto.resumen}
                </p>
              ) : null}
            </header>

            {puedePedir ? (
              <PedidoProducto
                slug={producto.slug}
                nombre={producto.nombre}
                presentaciones={opcionesPedido}
                solicitudDirecta={solicitudDirecta}
              />
            ) : presentaciones.length > 0 ? (
              <section aria-labelledby="presentaciones-titulo">
                <h2
                  id="presentaciones-titulo"
                  className="text-sm font-semibold text-marca"
                >
                  Presentaciones
                </h2>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {presentaciones.map((presentacion) => (
                    <li key={presentacion.id ?? presentacion.etiqueta}>
                      <span className={ficha.chip}>{presentacion.etiqueta}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className="flex flex-wrap gap-3 text-sm">
              <BotonEnlace
                href={`/contacto?producto=${encodeURIComponent(producto.nombre)}`}
                variante="secundario"
              >
                Pedir información
              </BotonEnlace>
              {!puedePedir && whatsapp ? (
                <a
                  href={whatsapp}
                  className="inline-flex min-h-11 items-center rounded-m border border-marca px-5 py-2 text-marca hover:bg-marca/5 focus-visible:rounded-m"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  WhatsApp
                </a>
              ) : null}
              {fichaTecnica?.url ? (
                <a
                  href={fichaTecnica.url}
                  className={claseEnlaceDocumento}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ficha técnica (PDF
                  {fichaTecnica.filesize
                    ? `, ${formatearPeso(fichaTecnica.filesize)}`
                    : ""}
                  )
                </a>
              ) : null}
              {hojaSeguridad?.url ? (
                <a
                  href={hojaSeguridad.url}
                  className={claseEnlaceDocumento}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Hoja de seguridad (PDF
                  {hojaSeguridad.filesize
                    ? `, ${formatearPeso(hojaSeguridad.filesize)}`
                    : ""}
                  )
                </a>
              ) : null}
            </div>
          </div>
        </AparicionGsap>

        {pestanas.length > 0 ? (
          <AparicionGsap className="mt-12" inicio="top 90%">
            <div data-aparece>
              <PestanasProducto
                pestanas={pestanas}
                etiquetaLista="Información del producto"
              />
            </div>
          </AparicionGsap>
        ) : null}

        {relacionados.length > 0 ? (
          <section className="mt-16" aria-labelledby="relacionados-titulo">
            <h2
              id="relacionados-titulo"
              className="font-titular text-xl text-marca"
            >
              Productos relacionados
            </h2>
            <p className="mt-1 text-sm text-texto/80">
              Del mismo cultivo o la misma categoría.
            </p>
            <div className="mt-6">
              <RejillaProductos productos={relacionados} priorizarImagenes={false} />
            </div>
          </section>
        ) : null}
      </main>
    </TransicionPagina>
  );
}
