import Image from "next/image";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import type { BloqueTexto } from "@/lib/nosotros/contenido-nosotros";
import type { FotoNosotros } from "@/lib/nosotros/obtener-recursos-nosotros";
import { anchoContenedor } from "@/lib/clases-sitio";

import estilos from "./compromiso-nosotros.module.css";

type CompromisoNosotrosProps = {
  compromiso: BloqueTexto | null;
  /** Frase de cierre de la historia («Porque en GROVELAB creemos…»). */
  cita: string | null;
  foto?: FotoNosotros;
};

/**
 * Cierre emocional: foto de cultivo a sangre con un panel sólido encima. El texto va
 * en el panel (no sobre la foto), así el contraste AA no depende de la imagen.
 */
export function CompromisoNosotros({ compromiso, cita, foto }: CompromisoNosotrosProps) {
  return (
    <section
      className={`${estilos.seccion} ${foto ? estilos.conFoto : ""}`}
      aria-labelledby="compromiso-titulo"
    >
      {foto ? (
        <ParallaxGsap className={estilos.fondo}>
          <div className={estilos.capaFoto} data-parallax="48">
            <Image src={foto.url} alt={foto.alt} fill sizes="100vw" className={estilos.foto} />
          </div>
        </ParallaxGsap>
      ) : null}

      <div className={`${anchoContenedor} ${estilos.contenedor}`}>
        <AparicionGsap className={estilos.panel}>
          <p className={estilos.rotulo} data-aparece>
            Compromiso con la agricultura
          </p>
          <h2 id="compromiso-titulo" className={estilos.titulo} data-aparece>
            {compromiso?.titulo ?? "Nuestro compromiso"}
          </h2>
          {compromiso ? (
            <p className={estilos.texto} data-aparece>
              {compromiso.cuerpo}
            </p>
          ) : null}
          {cita ? (
            <blockquote className={estilos.cita} data-aparece>
              <p>{cita}</p>
            </blockquote>
          ) : null}
        </AparicionGsap>
      </div>
    </section>
  );
}
