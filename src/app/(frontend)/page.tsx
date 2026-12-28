import type { Metadata } from "next";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { EncabezadoSeccion } from "@/components/encabezado-seccion";
import { CintaSeccion } from "@/components/layout/cinta-seccion";
import { FranjaRespaldo } from "@/components/franja-respaldo";
import { CtaAsesoria } from "@/components/portada/cta-asesoria";
import { HistoriaCultivo } from "@/components/portada/historia-cultivo";
import { ServiciosPortada } from "@/components/portada/servicios-portada";
import {
  SolucionesPortada,
  type SolucionPortada,
} from "@/components/portada/soluciones-portada";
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
import { hayDestinoPedido } from "@/lib/pedido/hay-destino-pedido.ts";
import { presentacionesParaPedido } from "@/lib/pedido/presentaciones.ts";
import { enlaceWhatsAppInformacion } from "@/lib/url-contacto.ts";
import sitio from "@/styles/sitio.module.css";

import styles from "./portada.module.css";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: "Grovelab — Productos para el agro" },
  description:
    "Catálogo de insumos agrícolas por cultivo: fertilizantes, fungicidas, insecticidas y bioestimulantes. Arma tu pedido en la web y recíbelo por WhatsApp.",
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
    cultivosDestacados,
    productosDestacados,
    ultimasNoticias,
    hayCultivos,
    pedidoActivo,
  ] = await Promise.all([
    obtenerTextosSitioPublico(),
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
      // «Nuestras soluciones» muestra hasta 3, en una sola fila.
      limit: 3,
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
    hayDestinoPedido(),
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

  const noticiasPortada = ultimasNoticias.docs.map((noticia) => ({
    slug: noticia.slug,
    titulo: noticia.titulo,
    fecha: noticia.fecha,
    resumen: noticia.resumen,
  }));

  // Solo productos publicados y destacados en el panel (el acceso público ya filtra el
  // estado). «Admite pedido» y el destino de WhatsApp deciden entre agregar o consultar.
  const solucionesPortada: SolucionPortada[] = productosDestacados.docs.map(
    (producto) => {
      const medio = primeraImagen(producto.galeria);
      const categoria =
        typeof producto.categoria === "object" ? producto.categoria : null;
      const puedePedir = pedidoActivo && producto.admitePedido !== false;
      const whatsapp = enlaceWhatsAppInformacion(producto.nombre);
      return {
        slug: producto.slug,
        nombre: producto.nombre,
        categoria: categoria?.nombre,
        resumen: producto.resumen,
        imagen: medio
          ? {
              url: medio.url ?? "",
              alt: medio.alt,
              width: medio.width,
              height: medio.height,
            }
          : null,
        acceso: puedePedir
          ? {
              tipo: "pedido",
              presentaciones: presentacionesParaPedido(producto.presentaciones),
            }
          : {
              tipo: "consulta",
              href:
                whatsapp ??
                `/contacto?producto=${encodeURIComponent(producto.nombre)}`,
              externo: whatsapp !== null,
            },
      };
    },
  );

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

        {solucionesPortada.length > 0 ? (
          <CintaSeccion tono="crema" borde="surco">
            <SolucionesPortada soluciones={solucionesPortada} />
          </CintaSeccion>
        ) : null}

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
