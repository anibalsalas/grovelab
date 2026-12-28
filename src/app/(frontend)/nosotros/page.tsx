import type { Metadata } from "next";

import { TransicionPagina } from "@/components/animacion/transicion-pagina";
import { CifrasNosotros, type CifraNosotros } from "@/components/nosotros/cifras-nosotros";
import { CompromisoNosotros } from "@/components/nosotros/compromiso-nosotros";
import { CtaNosotros } from "@/components/nosotros/cta-nosotros";
import { EspecialidadesNosotros } from "@/components/nosotros/especialidades-nosotros";
import { HeroNosotros } from "@/components/nosotros/hero-nosotros";
import { HistoriaNosotros } from "@/components/nosotros/historia-nosotros";
import { PrincipiosNosotros } from "@/components/nosotros/principios-nosotros";
import { TrayectoriaNosotros } from "@/components/nosotros/trayectoria-nosotros";
import { EstadoVacio } from "@/components/ui/estado-vacio";
import {
  contenedorPagina,
  idContenidoPrincipal,
  scrollMargenContenido,
} from "@/lib/clases-sitio";
import {
  aniosDeTrayectoria,
  componerContenidoNosotros,
  componerEspecialidades,
} from "@/lib/nosotros/contenido-nosotros";
import { obtenerRecursosNosotros } from "@/lib/nosotros/obtener-recursos-nosotros";
import {
  certificacionesPublicadas,
  obtenerTextosSitioPublico,
} from "@/lib/obtener-textos-sitio.ts";

/** Pregenerada: se refresca al guardar en el panel y, como respaldo, cada hora (plan 05). */
export const revalidate = 3600;

const ID_HISTORIA = "historia";

export async function generateMetadata(): Promise<Metadata> {
  const textos = await obtenerTextosSitioPublico();
  const lead =
    textos.nosotros?.descripcionLead?.trim() ||
    "Conoce la historia, la trayectoria y los principios de Grovelab en el agro peruano, además de las certificaciones y especialidades de la empresa.";
  return {
    title: "Nuestra historia en el agro",
    description: lead,
  };
}

export default async function NosotrosPage() {
  const [textos, recursos] = await Promise.all([
    obtenerTextosSitioPublico(),
    obtenerRecursosNosotros(),
  ]);

  const lead =
    textos.nosotros?.descripcionLead?.trim() ||
    "Historia y respaldo de Grovelab en el agro peruano.";
  const contenido = componerContenidoNosotros(textos.nosotros?.bloques);
  const { historia, principios, compromiso, otros } = contenido;

  const especialidades = componerEspecialidades(
    [
      historia?.apertura ?? "",
      ...(historia?.etapas.map((etapa) => etapa.texto) ?? []),
      ...principios.map((p) => p.cuerpo),
    ],
    recursos.categorias,
  );

  const cifras: CifraNosotros[] = [];
  if (historia?.anioFundacion) {
    const anios = aniosDeTrayectoria(historia.anioFundacion, new Date());
    if (anios > 0) {
      cifras.push({ valor: anios, prefijo: "Más de", etiqueta: "años de trayectoria en el agro" });
    }
    cifras.push({ valor: String(historia.anioFundacion), etiqueta: "año de fundación" });
  }
  if (especialidades.length > 0) {
    cifras.push({ valor: especialidades.length, etiqueta: "líneas de especialización" });
  }
  for (const certificacion of certificacionesPublicadas(textos)) {
    cifras.push({ valor: certificacion.valor, etiqueta: certificacion.etiqueta });
  }

  // Reparto de fotos: hero (2), historia (1), compromiso (la segunda del hero, si no hay más).
  const [fotoHero1, fotoHero2, fotoHistoria] = recursos.fotos;
  const fotosHero = [fotoHero1, fotoHero2].filter((f) => f !== undefined);
  const fotoCompromiso = recursos.fotos[3] ?? fotoHero2 ?? fotoHero1;

  const etapasTrayectoria = historia?.etapas ?? [];
  const hayContenido = Boolean(historia || principios.length || compromiso || otros.length);

  return (
    <TransicionPagina>
      <main id={idContenidoPrincipal} className={scrollMargenContenido}>
        <HeroNosotros
          titular={lead}
          anioFundacion={historia?.anioFundacion ?? null}
          fundador={historia?.fundador ?? null}
          fotos={fotosHero}
          idSiguiente={historia ? ID_HISTORIA : undefined}
        />

        {!hayContenido ? (
          <div className={contenedorPagina}>
            <EstadoVacio
              titulo="Estamos actualizando esta página"
              mensaje="Pronto publicaremos más sobre Grovelab y nuestro trabajo en el agro peruano. Mientras tanto, con gusto te orientamos por contacto."
              enlace={{ href: "/contacto", etiqueta: "Contactar" }}
            />
          </div>
        ) : null}

        {historia ? (
          <HistoriaNosotros id={ID_HISTORIA} historia={historia} foto={fotoHistoria} />
        ) : null}

        {/* Con un solo hito no hay recorrido que mostrar. */}
        {etapasTrayectoria.length > 1 ? <TrayectoriaNosotros etapas={etapasTrayectoria} /> : null}

        {principios.length > 0 ? <PrincipiosNosotros principios={principios} /> : null}

        {especialidades.length > 0 ? (
          <EspecialidadesNosotros especialidades={especialidades} />
        ) : null}

        {cifras.length > 0 ? <CifrasNosotros cifras={cifras} /> : null}

        {/* Bloques que el panel agregue y la página no reconozca: se muestran, no se pierden. */}
        {otros.length > 0 ? (
          <div className={`${contenedorPagina} grid gap-10`}>
            {otros.map((bloque) => (
              <section key={bloque.titulo} className="max-w-prose">
                <h2 className="font-titular text-h2 font-semibold leading-[var(--token-interlineado-h2)] tracking-tight text-marca">
                  {bloque.titulo}
                </h2>
                <p className="mt-3 whitespace-pre-wrap leading-relaxed">{bloque.cuerpo}</p>
              </section>
            ))}
          </div>
        ) : null}

        {compromiso || historia?.cita ? (
          <CompromisoNosotros
            compromiso={compromiso}
            cita={historia?.cita ?? null}
            foto={fotoCompromiso}
          />
        ) : null}

        <CtaNosotros telefono={textos.contacto?.telefono} correo={textos.contacto?.correo} />
      </main>
    </TransicionPagina>
  );
}
