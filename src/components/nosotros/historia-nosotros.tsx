import Image from "next/image";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import type { HistoriaNosotros as Historia } from "@/lib/nosotros/contenido-nosotros";
import type { FotoNosotros } from "@/lib/nosotros/obtener-recursos-nosotros";
import { anchoContenedor } from "@/lib/clases-sitio";

import estilos from "./historia-nosotros.module.css";
import { TextoResaltado } from "./texto-resaltado";

type HistoriaNosotrosProps = {
  id: string;
  historia: Historia;
  foto?: FotoNosotros;
};

/**
 * «Nuestra historia» como relato editorial: a la izquierda, el año de fundación y el
 * fundador (columna fija en escritorio); a la derecha, el origen como entradilla y el
 * resto del relato, con una foto desplazada que rompe la columna.
 * Las etapas y el cierre del mismo texto se muestran en las secciones siguientes.
 */
export function HistoriaNosotros({ id, historia, foto }: HistoriaNosotrosProps) {
  const { anioFundacion, fundador, apertura, relato } = historia;
  const [primerRelato, ...restoRelato] = relato;

  return (
    <section id={id} className={estilos.seccion} aria-labelledby={`${id}-titulo`}>
      <div className={`${anchoContenedor} ${estilos.rejilla}`}>
        {anioFundacion ? (
          <aside className={estilos.lateral} aria-label="Fundación">
            <AparicionGsap className={estilos.lateralFijo}>
              <p className={estilos.rotuloAnio} data-aparece>
                Año de fundación
              </p>
              <p className={estilos.anio} data-aparece>
                {anioFundacion}
              </p>
              {fundador ? (
                <p className={estilos.fundador} data-aparece>
                  <span className={estilos.fundadorNombre}>{fundador}</span>
                  <span className={estilos.fundadorRol}>Fundador</span>
                </p>
              ) : null}
            </AparicionGsap>
          </aside>
        ) : null}

        <div className={estilos.relato}>
          <AparicionGsap>
            <p className={estilos.rotulo} data-aparece>
              Quiénes somos
            </p>
            <h2 id={`${id}-titulo`} className={estilos.titulo} data-aparece>
              {historia.titulo}
            </h2>
            {apertura ? (
              <p className={estilos.entradilla} data-aparece>
                <TextoResaltado
                  texto={apertura}
                  resaltar={[anioFundacion ? `año ${anioFundacion}` : null, fundador]}
                  claseResaltado={estilos.resaltado}
                />
              </p>
            ) : null}
          </AparicionGsap>

          <div className={estilos.cuerpo}>
            {primerRelato ? (
              <AparicionGsap className={estilos.parrafos}>
                <p data-aparece>{primerRelato}</p>
              </AparicionGsap>
            ) : null}

            {foto ? (
              <ParallaxGsap className={estilos.foto}>
                <div className={estilos.marcoFoto} data-parallax="24">
                  <Image
                    src={foto.url}
                    alt={foto.alt}
                    fill
                    sizes="(min-width: 56rem) 30vw, 90vw"
                    className={estilos.imagen}
                  />
                </div>
              </ParallaxGsap>
            ) : null}

            {restoRelato.length > 0 ? (
              <AparicionGsap className={estilos.parrafos}>
                {restoRelato.map((parrafo) => (
                  <p key={parrafo} data-aparece>
                    {parrafo}
                  </p>
                ))}
              </AparicionGsap>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
