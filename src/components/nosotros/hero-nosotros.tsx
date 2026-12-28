import Image from "next/image";

import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import type { FotoNosotros } from "@/lib/nosotros/obtener-recursos-nosotros";
import { anchoContenedor } from "@/lib/clases-sitio";

import { EntradaHeroNosotros } from "./entrada-hero-nosotros";
import estilos from "./hero-nosotros.module.css";
import { IconoNosotros } from "./icono-nosotros";

type HeroNosotrosProps = {
  titular: string;
  anioFundacion: number | null;
  fundador: string | null;
  fotos: FotoNosotros[];
  /** Ancla de la sección siguiente (enlace «Conoce nuestra historia»). */
  idSiguiente?: string;
};

/**
 * Hero corporativo: franja de marca con el titular del panel a la izquierda y una
 * composición de dos fotos de cultivo a la derecha. A diferencia del hero de Inicio
 * (claro, con ilustración), aquí manda la fotografía sobre un fondo oscuro.
 * El texto nunca va sobre la foto: el contraste no depende de la imagen.
 */
export function HeroNosotros({
  titular,
  anioFundacion,
  fundador,
  fotos,
  idSiguiente,
}: HeroNosotrosProps) {
  const [principal, secundaria] = fotos;

  return (
    <section className={estilos.hero} aria-labelledby="nosotros-titular">
      <EntradaHeroNosotros className={`${anchoContenedor} ${estilos.rejilla}`}>
        <div className={estilos.texto}>
          <p className={estilos.rotulo} data-aparece>
            <span className={estilos.trazo} data-trazo aria-hidden="true" />
            Nosotros
            {anioFundacion ? <span className={estilos.desde}>· Desde {anioFundacion}</span> : null}
          </p>

          <h1 id="nosotros-titular" className={estilos.titular}>
            {titular}
          </h1>

          {fundador ? (
            <p className={estilos.firma} data-aparece>
              <IconoNosotros nombre="brote" className={estilos.firmaIcono} />
              <span>
                Fundada por el <strong className={estilos.firmaNombre}>{fundador}</strong>
              </span>
            </p>
          ) : null}

          {idSiguiente ? (
            <a href={`#${idSiguiente}`} className={estilos.bajar} data-aparece>
              Conoce nuestra historia
              <IconoNosotros nombre="flecha" className={estilos.bajarIcono} />
            </a>
          ) : null}
        </div>

        {principal ? (
          <div className={estilos.visual}>
            {anioFundacion ? (
              <span className={estilos.anioFondo} aria-hidden="true">
                {anioFundacion}
              </span>
            ) : null}

            <ParallaxGsap className={estilos.capaPrincipal}>
              <div className={estilos.marcoPrincipal} data-parallax="18">
                <Image
                  src={principal.url}
                  alt={principal.alt}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 56rem) 40vw, 90vw"
                  className={estilos.foto}
                  data-asienta
                />
              </div>
            </ParallaxGsap>

            {secundaria ? (
              <ParallaxGsap className={estilos.capaSecundaria}>
                {/* Parallax y entrada en nodos distintos: cada uno es dueño de su `transform`. */}
                <div className={estilos.marcoSecundario} data-parallax="42">
                  <div className={estilos.relleno} data-aparece>
                    <Image
                      src={secundaria.url}
                      alt={secundaria.alt}
                      fill
                      loading="eager"
                      sizes="(min-width: 56rem) 18vw, 40vw"
                      className={estilos.foto}
                    />
                  </div>
                </div>
              </ParallaxGsap>
            ) : null}
          </div>
        ) : null}
      </EntradaHeroNosotros>
    </section>
  );
}
