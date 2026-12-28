import Image from "next/image";

import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";
import type { IconoServicio } from "@/lib/servicios/contenido-servicios";
import type { EnlaceConsulta } from "@/lib/servicios/enlaces-servicios";
import type { FotoServicio } from "@/lib/servicios/obtener-fotos-servicios";

import { BotonServicio } from "./boton-servicio";
import { EntradaHeroServicios } from "./entrada-hero-servicios";
import estilos from "./hero-servicios.module.css";
import { IconoDeServicio } from "./icono-servicio";

export type AtajoServicio = {
  titulo: string;
  /** Ancla de la sección del servicio dentro de la página. */
  ancla: string;
  icono: IconoServicio;
};

type HeroServiciosProps = {
  /** Descripción breve que escribe Grovelab en el panel. */
  lead: string;
  atajos: AtajoServicio[];
  foto?: FotoServicio;
  enlaceAsesoria: EnlaceConsulta;
  /** Ancla de la primera sección de servicios. */
  idServicios?: string;
};

/**
 * Hero corporativo de Servicios. Frente a Nosotros (verde, dos fotos) y Inicio (claro,
 * ilustración): fondo en tinta del logo con curvas de nivel, una foto en arco y una ruta
 * dibujada hacia el campo. El texto nunca va sobre la foto: el contraste no depende de ella.
 * Los atajos a cada servicio salen del panel.
 */
export function HeroServicios({
  lead,
  atajos,
  foto,
  enlaceAsesoria,
  idServicios,
}: HeroServiciosProps) {
  return (
    <section className={estilos.hero} aria-labelledby="servicios-titular">
      <EntradaHeroServicios className={`${anchoContenedor} ${estilos.rejilla}`}>
        <div className={estilos.texto}>
          <p className={estilos.rotulo} data-aparece>
            <span className={estilos.trazo} data-trazo aria-hidden="true" />
            Servicios
          </p>

          <h1 id="servicios-titular" className={estilos.titular}>
            Importación y asesoría para el agro peruano
          </h1>

          <p className={estilos.lead} data-aparece>
            {lead}
          </p>

          <div className={estilos.acciones} data-aparece>
            <BotonServicio enlace={enlaceAsesoria} variante="claro">
              Solicitar asesoría
            </BotonServicio>
            {idServicios ? (
              <BotonServicio
                enlace={{ href: `#${idServicios}`, externo: false }}
                variante="claroContorno"
                conIcono={false}
              >
                Explorar servicios
              </BotonServicio>
            ) : null}
          </div>
        </div>

        <ParallaxGsap className={estilos.visual}>
          {foto ? (
            <div className={estilos.marco} data-parallax="16">
              <Image
                src={foto.url}
                alt={foto.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 56rem) 38vw, 90vw"
                className={estilos.foto}
                data-asienta
              />
            </div>
          ) : null}

          {/* Ruta decorativa: de la importación al campo. Solo un trazo; sin texto ni datos. */}
          <svg
            className={estilos.ruta}
            viewBox="0 0 400 500"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M30 470 C 30 380, 150 400, 170 320 S 120 200, 230 170 S 340 110, 330 40"
              pathLength={1}
              strokeDasharray={1}
              className={estilos.rutaTrazo}
              data-ruta
            />
            {[
              [30, 470],
              [170, 320],
              [230, 170],
              [330, 40],
            ].map(([cx, cy]) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={8} className={estilos.rutaNodo} data-nodo />
            ))}
          </svg>

          {atajos.length > 0 ? (
            <ul className={estilos.atajos} aria-label="Servicios" data-parallax="30">
              {atajos.map((atajo) => (
                <li key={atajo.ancla} data-aparece>
                  <a href={`#${atajo.ancla}`} className={estilos.atajo}>
                    <IconoDeServicio nombre={atajo.icono} className={estilos.atajoIcono} />
                    {atajo.titulo}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </ParallaxGsap>
      </EntradaHeroServicios>
    </section>
  );
}
