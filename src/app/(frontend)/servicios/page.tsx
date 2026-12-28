import type { Metadata } from "next";
import type { ReactNode } from "react";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { CintaSeccion } from "@/components/layout/cinta-seccion";
import { ConfianzaServicios } from "@/components/servicios/confianza-servicios";
import { CtaServicios } from "@/components/servicios/cta-servicios";
import { HeroServicios } from "@/components/servicios/hero-servicios";
import { ProcesoServicios } from "@/components/servicios/proceso-servicios";
import { PublicosServicios } from "@/components/servicios/publicos-servicios";
import { SeccionServicio } from "@/components/servicios/seccion-servicio";
import type { OpcionConsulta } from "@/components/servicios/selector-servicio-cta";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import {
  contenedorPagina,
  idContenidoPrincipal,
  scrollMargenContenido,
} from "@/lib/clases-sitio";
import {
  obtenerTextosSitioPublico,
  certificacionesPublicadas,
  serviciosLeadPublico,
  serviciosPublicados,
} from "@/lib/obtener-textos-sitio.ts";
import { resolverDestino } from "@/lib/pedido/destino.ts";
import {
  componerContenidoServicios,
  type ClaveServicio,
} from "@/lib/servicios/contenido-servicios";
import {
  crearEnlaceConsulta,
  mensajeGeneral,
  mensajePublico,
  mensajeServicio,
} from "@/lib/servicios/enlaces-servicios";
import { componerIndicadores } from "@/lib/servicios/indicadores-servicios";
import { obtenerFotosServicios } from "@/lib/servicios/obtener-fotos-servicios";
import { obtenerWhatsAppNumber } from "@/lib/url-contacto.ts";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

const etiquetaCta: Record<ClaveServicio, string> = {
  importacion: "Consultar sobre importación",
  asesoria: "Solicitar asesoría logística",
  otro: "Consultar este servicio",
};

/** Fondos de franja que se alternan entre secciones (nunca dos iguales seguidos). */
const tonos = ["neutra", "verde", "crema"] as const;

function anclaServicio(numero: number): string {
  return `servicio-${numero}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const textos = await obtenerTextosSitioPublico();
  return {
    title: "Servicios para el agro",
    description: serviciosLeadPublico(textos),
  };
}

export default async function ServiciosPage() {
  const [textos, fotos] = await Promise.all([
    obtenerTextosSitioPublico(),
    obtenerFotosServicios(),
  ]);
  const lead = serviciosLeadPublico(textos);
  const { servicios, segmentos, pilares } = componerContenidoServicios(
    serviciosPublicados(textos),
    lead,
  );

  // WhatsApp: el mismo número general del resto del sitio. Sin número, los botones llevan a Contacto.
  const destino = resolverDestino({ numeroGeneral: obtenerWhatsAppNumber() });
  const enlaceGeneral = crearEnlaceConsulta(destino, mensajeGeneral());

  if (servicios.length === 0) {
    return (
      <TransicionPagina>
        <main id={idContenidoPrincipal} className={scrollMargenContenido}>
          <HeroServicios lead={lead} atajos={[]} enlaceAsesoria={enlaceGeneral} foto={fotos[0]} />
          <div className={contenedorPagina}>
            <EstadoVacio
              titulo="Servicios en preparación"
              mensaje="Estamos ordenando la información sobre importación, asesoría y logística. Escríbenos y te contamos qué podemos hacer por tu cultivo o empresa."
              enlace={{ href: "/contacto", etiqueta: "Solicitar información" }}
            />
          </div>
        </main>
      </TransicionPagina>
    );
  }

  const indicadores = componerIndicadores({
    bloquesNosotros: textos.nosotros?.bloques,
    certificaciones: certificacionesPublicadas(textos),
    hoy: new Date(),
  });

  // Foto 0 para el hero; el resto se reparte en orden, sin repetir. Sin foto, el panel usa el icono.
  const fotoHero = fotos[0];
  const fotosServicio = servicios.map((_, indice) => fotos[1 + indice]);
  const fotoPublicos = fotos[1 + servicios.length];

  const opcionesCta: OpcionConsulta[] = destino
    ? [
        {
          id: "general",
          etiqueta: "Consulta general",
          href: enlaceGeneral.href,
        },
        ...servicios.map((servicio, indice) => ({
          id: anclaServicio(indice + 1),
          etiqueta: servicio.titulo,
          href: crearEnlaceConsulta(destino, mensajeServicio(servicio.titulo)).href,
        })),
      ]
    : [];

  const secciones: { clave: string; nodo: ReactNode }[] = [
    ...servicios.map((servicio, indice) => ({
      clave: anclaServicio(indice + 1),
      nodo: (
        <SeccionServicio
          servicio={servicio}
          numero={indice + 1}
          id={anclaServicio(indice + 1)}
          invertida={indice % 2 === 1}
          foto={fotosServicio[indice]}
          enlace={crearEnlaceConsulta(destino, mensajeServicio(servicio.titulo))}
          etiquetaCta={etiquetaCta[servicio.clave]}
        />
      ),
    })),
    { clave: "proceso", nodo: <ProcesoServicios enlace={enlaceGeneral} /> },
  ];

  if (segmentos.length > 0) {
    secciones.push({
      clave: "publicos",
      nodo: (
        <PublicosServicios
          foto={fotoPublicos}
          publicos={segmentos.map((segmento) => ({
            ...segmento,
            enlace: crearEnlaceConsulta(
              destino,
              mensajePublico(segmento.servicio, segmento.perfil),
            ),
          }))}
        />
      ),
    });
  }

  secciones.push({
    clave: "confianza",
    nodo: <ConfianzaServicios pilares={pilares} indicadores={indicadores} />,
  });

  // Sin preguntas frecuentes: Grovelab no ha entregado información oficial para responderlas
  // (costos, plazos o requisitos de importación no se inventan).

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={scrollMargenContenido}>
        <HeroServicios
          lead={lead}
          atajos={servicios.map((servicio, indice) => ({
            titulo: servicio.titulo,
            ancla: anclaServicio(indice + 1),
            icono: servicio.clave === "asesoria" ? "camion" : "contenedor",
          }))}
          foto={fotoHero}
          enlaceAsesoria={enlaceGeneral}
          idServicios={anclaServicio(1)}
        />

        {secciones.map((seccion, indice) => (
          <CintaSeccion
            key={seccion.clave}
            tono={tonos[indice % tonos.length] ?? "neutra"}
            contenedor={false}
            borde="surco"
          >
            {seccion.nodo}
          </CintaSeccion>
        ))}

        <CtaServicios opciones={opcionesCta} />
      </main>
    </TransicionPagina>
  );
}
