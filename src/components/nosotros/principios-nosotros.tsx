import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import type { BloqueTexto, ClavePrincipio } from "@/lib/nosotros/contenido-nosotros";
import { anchoContenedor } from "@/lib/clases-sitio";

import { IconoNosotros, type NombreIcono } from "./icono-nosotros";
import estilos from "./principios-nosotros.module.css";

type Principio = BloqueTexto & { clave: ClavePrincipio };

type PrincipiosNosotrosProps = {
  principios: Principio[];
};

const iconos: Record<ClavePrincipio, NombreIcono> = {
  proposito: "brote",
  mision: "brujula",
  vision: "horizonte",
  valores: "hoja",
};

/** Rótulo breve sobre cada bloque; el título real del panel va como H3. */
const rotulos: Record<ClavePrincipio, string> = {
  proposito: "Por qué existimos",
  mision: "Lo que hacemos",
  vision: "Hacia dónde vamos",
  valores: "Cómo trabajamos",
};

/**
 * Misión y visión con dos tratamientos distintos (claro y de marca) en una rejilla
 * desfasada, para que no se lean como dos tarjetas iguales. Si el panel suma propósito
 * o valores, entran en la misma rejilla alternando tratamiento.
 */
export function PrincipiosNosotros({ principios }: PrincipiosNosotrosProps) {
  return (
    <section className={estilos.seccion} aria-labelledby="principios-titulo">
      <div className={anchoContenedor}>
        <h2 id="principios-titulo" className="sr-only">
          Misión y visión
        </h2>
        <AparicionGsap className={estilos.rejilla} separacion={0.18}>
          {principios.map((principio, indice) => (
            <article
              key={principio.clave}
              className={`${estilos.bloque} ${indice % 2 === 1 ? estilos.bloqueMarca : estilos.bloqueClaro}`}
              data-aparece
            >
              <div className={estilos.cabecera}>
                <span className={estilos.icono}>
                  <IconoNosotros nombre={iconos[principio.clave]} className={estilos.iconoSvg} />
                </span>
                <p className={estilos.rotulo}>{rotulos[principio.clave]}</p>
              </div>
              <h3 className={estilos.titulo}>{principio.titulo}</h3>
              <p className={estilos.texto}>{principio.cuerpo}</p>
            </article>
          ))}
        </AparicionGsap>
      </div>
    </section>
  );
}
