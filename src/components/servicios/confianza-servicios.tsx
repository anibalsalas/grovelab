import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ContadorAnimado } from "@/components/nosotros/contador-animado";
import { anchoContenedor } from "@/lib/clases-sitio";
import type { Pilar } from "@/lib/servicios/contenido-servicios";
import type { IndicadorServicios } from "@/lib/servicios/indicadores-servicios";

import estilos from "./confianza-servicios.module.css";
import { IconoDeServicio } from "./icono-servicio";

type ConfianzaServiciosProps = {
  pilares: Pilar[];
  /** Solo datos verificables: años calculados desde la fundación y certificaciones confirmadas. */
  indicadores: IndicadorServicios[];
};

/**
 * Respaldo de los servicios: pilares que se leen en los textos de Grovelab, indicadores
 * únicamente si hay un dato verificable en el panel, y el aviso original sobre cambios en
 * trámites y requisitos, integrado como una nota visible y no como letra pequeña.
 */
export function ConfianzaServicios({ pilares, indicadores }: ConfianzaServiciosProps) {
  return (
    <section className={estilos.seccion} aria-labelledby="confianza-titulo">
      <div className={anchoContenedor}>
        <header className={estilos.encabezado}>
          <p className={estilos.rotulo}>Respaldo</p>
          <h2 id="confianza-titulo" className={estilos.titulo}>
            Lo que respalda nuestros servicios
          </h2>
        </header>

        {pilares.length > 0 ? (
          <AparicionGsap>
            <ul className={estilos.pilares}>
              {pilares.map((pilar) => (
                <li key={pilar.clave} className={estilos.pilar} data-aparece>
                  <span className={estilos.pilarIcono}>
                    <IconoDeServicio nombre={pilar.icono} className={estilos.pilarSvg} />
                  </span>
                  <h3 className={estilos.pilarTitulo}>{pilar.titulo}</h3>
                  <p className={estilos.pilarTexto}>{pilar.texto}</p>
                </li>
              ))}
            </ul>
          </AparicionGsap>
        ) : null}

        {indicadores.length > 0 ? (
          <AparicionGsap>
            <dl className={estilos.indicadores}>
              {indicadores.map((indicador) => (
                <div key={indicador.etiqueta} className={estilos.indicador} data-aparece>
                  <dt className={estilos.indicadorEtiqueta}>{indicador.etiqueta}</dt>
                  <dd className={estilos.indicadorValor}>
                    {indicador.prefijo ? (
                      <span className={estilos.indicadorPrefijo}>{indicador.prefijo}</span>
                    ) : null}
                    {typeof indicador.valor === "number" ? (
                      <ContadorAnimado valor={indicador.valor} />
                    ) : (
                      indicador.valor
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </AparicionGsap>
        ) : null}

        <AparicionGsap>
          <div className={estilos.aviso} role="note" aria-label="Aviso sobre trámites y requisitos" data-aparece>
            <span className={estilos.avisoIcono}>
              <IconoDeServicio nombre="aviso" className={estilos.avisoSvg} />
            </span>
            <p className={estilos.avisoTexto}>
              Los trámites y requisitos pueden cambiar. Consulta con un asesor de Grovelab antes de
              tomar una decisión.
            </p>
          </div>
        </AparicionGsap>
      </div>
    </section>
  );
}
