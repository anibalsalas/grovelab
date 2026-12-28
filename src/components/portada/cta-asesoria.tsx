import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import { CintaSeccion } from "@/components/layout/cinta-seccion";
import { BotonEnlace } from "@/components/ui/boton-enlace";
import { anchoContenedor } from "@/lib/clases-sitio";

import estilos from "./cta-asesoria.module.css";

type CtaAsesoriaProps = {
  /** Sin zonas publicadas, `/zonas-comerciales` responde 404: el botón no se muestra. */
  hayZonas: boolean;
};

function Flecha() {
  return (
    <svg
      className={estilos.flecha}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/**
 * Cierre de la portada: franja de marca con arcos y resplandor que se mueven apenas
 * al desplazarse, texto alineado a la izquierda y las acciones a la derecha.
 * Termina con un borde «surco» en el color del pie para enlazar con él.
 */
export function CtaAsesoria({ hayZonas }: CtaAsesoriaProps) {
  return (
    <CintaSeccion tono="marca" contenedor={false} className={estilos.banda}>
      <ParallaxGsap className={estilos.decoracion} decorativo>
        <span className={estilos.resplandor} data-parallax="40" />
        <span className={estilos.arcoGrande} data-parallax="28" />
        <span className={estilos.arcoMedio} data-parallax="16" />
      </ParallaxGsap>

      <section
        aria-labelledby="cta-titulo"
        className={`${anchoContenedor} ${estilos.contenido}`}
      >
        <AparicionGsap className={estilos.rejilla}>
          <div className={estilos.texto} data-aparece>
            <h2
              id="cta-titulo"
              className="font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight"
            >
              ¿Necesitas asesoría?
            </h2>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-fondo/95">
              Cuéntanos tu cultivo y te orientamos con el producto adecuado.
            </p>
          </div>

          <div className={estilos.acciones}>
            <div data-aparece>
              <BotonEnlace
                href="/contacto"
                variante="sobreMarca"
                className={estilos.boton}
              >
                Ir a contacto
                <Flecha />
              </BotonEnlace>
            </div>
            {hayZonas ? (
              <div data-aparece>
                <BotonEnlace
                  href="/zonas-comerciales"
                  variante="sobreMarca"
                  className={`${estilos.boton} ${estilos.botonContorno}`}
                >
                  Ver asesores por zona
                </BotonEnlace>
              </div>
            ) : null}
          </div>
        </AparicionGsap>
      </section>

      <span className={estilos.borde} aria-hidden="true" />
    </CintaSeccion>
  );
}
