import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import { EncabezadoSeccion } from "@/components/encabezado-seccion";
import { BotonEnlace } from "@/components/ui/boton-enlace";

import estilos from "./servicios-portada.module.css";

export type ServicioPortada = {
  titulo: string;
  descripcion?: string | null;
};

type ServiciosPortadaProps = {
  servicios: readonly ServicioPortada[];
};

function numeroDeFila(indice: number): string {
  return String(indice + 1).padStart(2, "0");
}

/**
 * Servicios de la portada. Composición editorial en lugar de tarjetas: a un lado el
 * encabezado y el enlace a todos los servicios; al otro, una lista numerada con
 * separadores finos. Se adapta a cualquier cantidad de servicios publicados.
 */
export function ServiciosPortada({ servicios }: ServiciosPortadaProps) {
  if (servicios.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="servicios-portada">
      <AparicionGsap>
        <ParallaxGsap className={estilos.composicion}>
          <div className={estilos.intro}>
            <div data-aparece>
              <EncabezadoSeccion
                id="servicios-portada"
                titulo="Servicios"
                descripcion="Importación, asesoría y registro para llevar la formulación a tu campo."
              />
              <div className={estilos.accion}>
                <BotonEnlace href="/servicios" variante="secundario">
                  Ver todos los servicios
                </BotonEnlace>
              </div>
            </div>

            {/* Arcos decorativos: el mismo lenguaje del hero, con parallax moderado. */}
            <div className={estilos.arcos} aria-hidden="true">
              <span className={estilos.arcoGrande} data-parallax="26" />
              <span className={estilos.arcoMedio} data-parallax="14" />
            </div>
          </div>

          <ol className={estilos.lista}>
            {servicios.map((servicio, indice) => (
              <li key={servicio.titulo} className={estilos.fila} data-aparece>
                <span className={estilos.numero} aria-hidden="true">
                  {numeroDeFila(indice)}
                </span>
                <div className={estilos.contenido}>
                  <h3 className="font-titular text-h3 font-semibold leading-[var(--token-interlineado-h3)] text-marca">
                    {servicio.titulo}
                  </h3>
                  {servicio.descripcion ? (
                    <p className="mt-2 max-w-prose leading-relaxed text-texto/90">
                      {servicio.descripcion}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </ParallaxGsap>
      </AparicionGsap>
    </section>
  );
}
