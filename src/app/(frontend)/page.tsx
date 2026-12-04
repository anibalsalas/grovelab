import type { Metadata } from "next";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { EncabezadoSeccion } from "@/components/encabezado-seccion";
import { CintaSeccion } from "@/components/layout/cinta-seccion";
import { FormularioBuscador } from "@/components/formulario-buscador";
import { FranjaRespaldo } from "@/components/franja-respaldo";
import { CtaAsesoria } from "@/components/portada/cta-asesoria";
import { HistoriaCultivo } from "@/components/portada/historia-cultivo";
import { ProductosDestacados } from "@/components/portada/productos-destacados";
import { ServiciosPortada } from "@/components/portada/servicios-portada";
import { VisualHero } from "@/components/portada/visual-hero";
import { TarjetaVideo } from "@/components/tarjeta-video";
import { UltimasNoticias } from "@/components/ultimas-noticias";
import { BotonEnlace } from "@/components/ui/boton-enlace";
import { TarjetaCultivo } from "@/components/ui/tarjeta-cultivo";
import {
  anchoContenedor,
  clasesMainPortada,
  idContenidoPrincipal,
} from "@/lib/clases-sitio";
import {
  certificacionesPublicadas,
  obtenerTextosSitioPublico,
  serviciosPublicados,
} from "@/lib/obtener-textos-sitio.ts";
import { parsearUrlVideoIncrustado } from "@/lib/video-incrustado.ts";
import { hayCultivosPublicados } from "@/lib/hay-cultivos-publicados.ts";
import { hayZonasPublicadas } from "@/lib/hay-zonas-publicadas.ts";
import { medioPopulado, primeraImagen } from "@/lib/medio-populado.ts";
import { getPayloadClient } from "@/lib/payload-client";
import sitio from "@/styles/sitio.module.css";

import styles from "./portada.module.css";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Grovelab — Productos para el agro" },
  description:
    "Formulaciones para el sector agrícola. Catálogo por cultivo y asesoría técnica.",
};

const pasosHistoria = [
  {
    numero: "01",
    titulo: "Suelo y raíz",
    texto:
      "Nutrición y acondicionamiento del suelo para un arranque sano.",
  },
  {
    numero: "02",
    titulo: "Crecimiento",
    texto: "Protección y bioestimulación en cada etapa del cultivo.",
  },
  {
    numero: "03",
    titulo: "Cosecha",
    texto: "Resultados con respaldo técnico y formulaciones específicas.",
  },
] as const;

export default async function HomePage() {
  const payload = await getPayloadClient();

  const [
    textos,
    cultivos,
    plagas,
    categorias,
    cultivosDestacados,
    productosDestacados,
    ultimasNoticias,
    hayCultivos,
  ] = await Promise.all([
    obtenerTextosSitioPublico(),
    payload.find({
      overrideAccess: false,
      collection: "cultivos",
      limit: 200,
      sort: "nombre",
      depth: 0,
    }),
    payload.find({ overrideAccess: false, collection: "plagas", limit: 200, sort: "nombre", depth: 0 }),
    payload.find({
      overrideAccess: false,
      collection: "categorias",
      limit: 200,
      sort: "orden",
      depth: 0,
    }),
    payload.find({
      overrideAccess: false,
      collection: "cultivos",
      limit: 6,
      where: { destacado: { equals: true } },
      sort: "nombre",
      depth: 1,
    }),
    payload.find({
      overrideAccess: false,
      collection: "productos",
      limit: 6,
      where: { destacado: { equals: true } },
      sort: "nombre",
      depth: 1,
    }),
    payload.find({
      overrideAccess: false,
      collection: "noticias",
      limit: 3,
      sort: "-fecha",
      depth: 0,
    }),
    hayCultivosPublicados(),
  ]);
  const hayZonas = await hayZonasPublicadas();

  const titular =
    textos.titularPortada?.trim() ||
    "Titular de portada: POR CONFIRMAR con Grovelab";
  const subtitulo =
    textos.subtituloPortada?.trim() ||
    "Subtítulo: POR CONFIRMAR con Grovelab.";

  const certificaciones = certificacionesPublicadas(textos);
  const servicios = serviciosPublicados(textos);
  const urlTestimonio = textos.testimonio?.urlVideo?.trim();
  const videoTestimonio =
    urlTestimonio && parsearUrlVideoIncrustado(urlTestimonio)
      ? urlTestimonio
      : null;

  const opcionesCultivos = cultivos.docs.map((c) => ({
    slug: c.slug,
    nombre: c.nombre,
  }));
  const opcionesPlagas = plagas.docs.map((p) => ({
    slug: p.slug,
    nombre: p.nombre,
  }));
  const opcionesCategorias = categorias.docs.map((c) => ({
    slug: c.slug,
    nombre: c.nombre,
  }));

  const noticiasPortada = ultimasNoticias.docs.map((noticia) => ({
    slug: noticia.slug,
    titulo: noticia.titulo,
    fecha: noticia.fecha,
    resumen: noticia.resumen,
  }));

  const productosPortada = productosDestacados.docs.map((producto) => {
    const medio = primeraImagen(producto.galeria);
    return {
      slug: producto.slug,
      nombre: producto.nombre,
      resumen: producto.resumen,
      imagen: medio
        ? {
            url: medio.url ?? "",
            alt: medio.alt,
            width: medio.width,
            height: medio.height,
          }
        : null,
    };
  });

  const hayDestacados =
    cultivosDestacados.docs.length > 0 || productosDestacados.docs.length > 0;

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={clasesMainPortada}>
        <CintaSeccion tono="neutra" contenedor={false}>
          <section className={styles.hero} aria-labelledby="portada-titular">
            <div className={styles.capaCampo} aria-hidden="true" />
            <div className={styles.capaHoja} aria-hidden="true" />
            <div className={`${anchoContenedor} ${styles.heroGrid}`}>
              <div className={styles.contenidoHero}>
                <p className={`${styles.etiquetaMarca} ${styles.entra}`}>
                  Grovelab
                </p>
                <h1
                  id="portada-titular"
                  className={`${styles.entra} ${styles.orden1} mt-3 font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight text-marca`}
                >
                  {titular}
                </h1>
                <p
                  className={`${styles.entra} ${styles.orden2} mt-5 max-w-prose font-texto text-lg font-normal leading-relaxed text-texto/85`}
                >
                  {subtitulo}
                </p>
                <div className={styles.acciones}>
                  <BotonEnlace
                    href={hayCultivos ? "/cultivos" : "/productos"}
                    variante="primario"
                    className={`${styles.cta} ${styles.entra} ${styles.orden3}`}
                  >
                    {hayCultivos ? "Ver cultivos" : "Ver productos"}
                    <svg
                      className={styles.flecha}
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </BotonEnlace>
                  <BotonEnlace
                    href="/contacto"
                    variante="secundario"
                    className={`${styles.cta} ${styles.entra} ${styles.orden4}`}
                  >
                    Contactar
                  </BotonEnlace>
                </div>
              </div>
              <div className={styles.decoracionHero}>
                <VisualHero />
              </div>
            </div>
          </section>
        </CintaSeccion>

        <CintaSeccion tono="verde" borde="surco">
          <HistoriaCultivo
            pasos={pasosHistoria}
            acciones={
              <BotonEnlace
                href={hayCultivos ? "/cultivos" : "/productos"}
                variante="secundario"
              >
                {hayCultivos ? "Explorar cultivos" : "Explorar productos"}
              </BotonEnlace>
            }
          />
        </CintaSeccion>

        <CintaSeccion tono="crema" borde="surco">
          <section aria-labelledby="buscador-titulo">
            <AparicionGsap>
              <FormularioBuscador
                cultivos={opcionesCultivos}
                plagas={opcionesPlagas}
                categorias={opcionesCategorias}
                mostrarEnlaceCultivos={hayCultivos}
              />
            </AparicionGsap>
          </section>
        </CintaSeccion>

        {!hayDestacados ? (
          <CintaSeccion tono="neutra" borde="surco">
            <section
              className={sitio.seccionEnCinta}
              aria-labelledby="acceso-catalogo"
            >
              <div className={sitio.bloqueAccesoCatalogo}>
                <div className="max-w-prose">
                  <p className="text-sm font-medium tracking-wide text-acento uppercase">
                    Catálogo
                  </p>
                  <h2
                    id="acceso-catalogo"
                    className="mt-1 font-titular text-2xl text-marca sm:text-3xl"
                  >
                    Encuentra la formulación para tu cultivo
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-texto/85">
                    Explora productos por categoría o navega cultivos con
                    recomendaciones técnicas.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <BotonEnlace href="/productos" variante="primario">
                    Ver productos
                  </BotonEnlace>
                  {hayCultivos ? (
                    <BotonEnlace href="/cultivos" variante="secundario">
                      Ver cultivos
                    </BotonEnlace>
                  ) : null}
                </div>
              </div>
            </section>
          </CintaSeccion>
        ) : null}

        {cultivosDestacados.docs.length > 0 ? (
          <CintaSeccion tono="verde" borde="surco">
            <section
              className={sitio.seccionEnCinta}
              aria-labelledby="cultivos-destacados"
            >
              <EncabezadoSeccion
                id="cultivos-destacados"
                titulo="Cultivos destacados"
                descripcion="Encuentra productos formulados para tu cultivo."
              />
              <ul className={`mt-8 ${styles.tarjetas}`}>
                {cultivosDestacados.docs.map((cultivo) => {
                  const medio = medioPopulado(cultivo.imagen);
                  return (
                    <li key={cultivo.id}>
                      <TarjetaCultivo
                        slug={cultivo.slug}
                        nombre={cultivo.nombre}
                        resumen={cultivo.resumen}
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
            </section>
          </CintaSeccion>
        ) : null}

        {productosPortada.length > 0 ? (
          <CintaSeccion tono="crema" borde="surco">
            <ProductosDestacados productos={productosPortada} />
          </CintaSeccion>
        ) : null}

        {certificaciones.length > 0 ? (
          <CintaSeccion tono="neutra" borde="surco">
            <section className={sitio.seccionEnCinta}>
              <FranjaRespaldo items={certificaciones} />
            </section>
          </CintaSeccion>
        ) : null}

        {servicios.length > 0 ? (
          <CintaSeccion tono="verde" borde="surco">
            <ServiciosPortada servicios={servicios} />
          </CintaSeccion>
        ) : null}

        {videoTestimonio ? (
          <CintaSeccion tono="crema" borde="surco">
            <section className={sitio.seccionEnCinta}>
              <TarjetaVideo
                urlVideo={videoTestimonio}
                titulo={textos.testimonio?.titulo}
              />
            </section>
          </CintaSeccion>
        ) : null}

        {noticiasPortada.length > 0 ? (
          <CintaSeccion tono="neutra" borde="surco">
            <section className={sitio.seccionEnCinta}>
              <UltimasNoticias noticias={noticiasPortada} />
            </section>
          </CintaSeccion>
        ) : null}

        <CtaAsesoria hayZonas={hayZonas} />
      </main>
    </TransicionPagina>
  );
}
