import Image from "next/image";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";
import type { IconoServicio, ServicioComposed } from "@/lib/servicios/contenido-servicios";
import type { EnlaceConsulta } from "@/lib/servicios/enlaces-servicios";
import type { FotoServicio } from "@/lib/servicios/obtener-fotos-servicios";

import { BotonServicio } from "./boton-servicio";
import { IconoDeServicio } from "./icono-servicio";
import estilos from "./seccion-servicio.module.css";

type SeccionServicioProps = {
  servicio: ServicioComposed;
  /** Posición del servicio (1, 2…): numeral editorial y ancla. */
  numero: number;
  id: string;
  /** Invierte la composición (imagen a la izquierda) para alternar entre secciones. */
  invertida?: boolean;
  foto?: FotoServicio;
  enlace: EnlaceConsulta;
  etiquetaCta: string;
};

const iconoPrincipal: Record<ServicioComposed["clave"], IconoServicio> = {
  importacion: "contenedor",
  asesoria: "camion",
  otro: "brote",
};

/**
 * Sección editorial de un servicio: texto a un lado (título, descripción original,
 * alcances reconocidos en ella, beneficios y referencias citadas) e imagen al otro.
 * Alcances, beneficios y referencias salen del propio texto del panel; si no se
 * reconoce ninguno, la sección muestra solo el párrafo original. Sin foto, el panel
 * visual se compone con el icono del servicio.
 */
export function SeccionServicio({
  servicio,
  numero,
  id,
  invertida = false,
  foto,
  enlace,
  etiquetaCta,
}: SeccionServicioProps) {
  const numeral = String(numero).padStart(2, "0");
  const idTitulo = `${id}-titulo`;

  return (
    <section id={id} className={estilos.seccion} aria-labelledby={idTitulo}>
      <div className={`${anchoContenedor} ${estilos.rejilla} ${invertida ? estilos.invertida : ""}`}>
        <AparicionGsap className={estilos.texto}>
          <p className={estilos.rotulo} data-aparece>
            Servicio {numeral}
          </p>
          <h2 id={idTitulo} className={estilos.titulo} data-aparece>
            {servicio.titulo}
          </h2>

          {servicio.descripcion ? (
            <p className={estilos.descripcion} data-aparece>
              {servicio.descripcion}
            </p>
          ) : (
            <p className={estilos.pendiente} data-aparece>
              POR CONFIRMAR
            </p>
          )}

          {servicio.alcances.length > 0 ? (
            <ul className={estilos.alcances} aria-label={`Alcances de ${servicio.titulo}`}>
              {servicio.alcances.map((alcance) => (
                <li key={alcance.etiqueta} className={estilos.alcance} data-aparece>
                  <span className={estilos.alcanceIcono}>
                    <IconoDeServicio nombre={alcance.icono} className={estilos.alcanceSvg} />
                  </span>
                  <span>
                    <strong className={estilos.alcanceNombre}>{alcance.etiqueta}</strong>
                    {alcance.detalle ? (
                      <span className={estilos.alcanceDetalle}>{alcance.detalle}</span>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {servicio.beneficios.length > 0 ? (
            <ul className={estilos.beneficios} data-aparece>
              {servicio.beneficios.map((beneficio) => (
                <li key={beneficio} className={estilos.beneficio}>
                  <IconoDeServicio nombre="check" className={estilos.beneficioIcono} />
                  {beneficio}
                </li>
              ))}
            </ul>
          ) : null}

          {servicio.referencias.length > 0 ? (
            <p className={estilos.referencias} data-aparece>
              <span>Citado en este servicio:</span>
              {servicio.referencias.map((referencia) => (
                <span key={referencia} className={estilos.referencia}>
                  {referencia}
                </span>
              ))}
            </p>
          ) : null}

          <div className={estilos.cta} data-aparece>
            <BotonServicio enlace={enlace} variante="solido">
              {etiquetaCta}
            </BotonServicio>
          </div>
        </AparicionGsap>

        <ParallaxGsap className={estilos.visual} decorativo={!foto}>
          <div className={estilos.marco} data-parallax="14">
            {foto ? (
              <Image
                src={foto.url}
                alt={foto.alt}
                fill
                sizes="(min-width: 56rem) 40vw, 90vw"
                className={estilos.foto}
              />
            ) : (
              <span className={estilos.panelIcono} aria-hidden="true">
                <IconoDeServicio nombre={iconoPrincipal[servicio.clave]} className={estilos.panelSvg} />
              </span>
            )}
          </div>

          {foto ? (
            <span className={estilos.insignia} aria-hidden="true" data-parallax="-30">
              <IconoDeServicio nombre={iconoPrincipal[servicio.clave]} className={estilos.insigniaSvg} />
            </span>
          ) : null}
        </ParallaxGsap>
      </div>
    </section>
  );
}
