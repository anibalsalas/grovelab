import Image from "next/image";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";
import type { Segmento } from "@/lib/servicios/contenido-servicios";
import type { EnlaceConsulta } from "@/lib/servicios/enlaces-servicios";
import type { FotoServicio } from "@/lib/servicios/obtener-fotos-servicios";

import { BotonServicio } from "./boton-servicio";
import { IconoDeServicio } from "./icono-servicio";
import estilos from "./publicos-servicios.module.css";

export type PublicoConEnlace = Segmento & { enlace: EnlaceConsulta };

type PublicosServiciosProps = {
  publicos: PublicoConEnlace[];
  foto?: FotoServicio;
};

/**
 * Públicos a los que Grovelab dirige sus servicios: solo los que nombran los textos del panel.
 * Filas editoriales (no tarjetas) con el servicio relacionado y una consulta que abre
 * WhatsApp ya redactado con el perfil. La fila entera es clicable (enlace extendido).
 */
export function PublicosServicios({ publicos, foto }: PublicosServiciosProps) {
  return (
    <section className={estilos.seccion} aria-labelledby="publicos-titulo">
      <div className={`${anchoContenedor} ${estilos.rejilla}`}>
        <div className={estilos.lateral}>
          <header>
            <p className={estilos.rotulo}>Para quién</p>
            <h2 id="publicos-titulo" className={estilos.titulo}>
              ¿A quiénes están dirigidos nuestros servicios?
            </h2>
          </header>

          {foto ? (
            <ParallaxGsap className={estilos.foto} decorativo={false}>
              <div className={estilos.marco} data-parallax="14">
                <Image
                  src={foto.url}
                  alt={foto.alt}
                  fill
                  sizes="(min-width: 56rem) 30vw, 70vw"
                  className={estilos.imagen}
                />
              </div>
            </ParallaxGsap>
          ) : null}
        </div>

        <AparicionGsap>
          <ul className={estilos.lista}>
            {publicos.map((publico) => (
              <li key={publico.clave} className={estilos.fila} data-aparece>
                <span className={estilos.icono}>
                  <IconoDeServicio nombre={publico.icono} className={estilos.iconoSvg} />
                </span>
                <div className={estilos.cuerpo}>
                  <h3 className={estilos.nombre}>{publico.etiqueta}</h3>
                  <p className={estilos.servicio}>Servicio: {publico.servicio}</p>
                  <BotonServicio
                    enlace={publico.enlace}
                    variante="enlace"
                    className={estilos.consultar}
                  >
                    Consultar<span className="sr-only"> como {publico.perfil}</span>
                  </BotonServicio>
                </div>
              </li>
            ))}
          </ul>
        </AparicionGsap>
      </div>
    </section>
  );
}
