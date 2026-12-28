import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";
import type { EnlaceConsulta } from "@/lib/servicios/enlaces-servicios";

import { BotonServicio } from "./boton-servicio";
import { LineaProgresoProceso } from "./linea-progreso-proceso";
import estilos from "./proceso-servicios.module.css";

type ProcesoServiciosProps = {
  enlace: EnlaceConsulta;
};

/**
 * Cómo empezar. Grovelab no tiene documentado un procedimiento para los servicios, así que
 * esta sección NO describe trámites, plazos ni requisitos: solo orienta el camino hacia la
 * consulta (elegir, escribir, conversar con un asesor). La única afirmación sobre el asesor
 * es la que ya hacía la página («consulta con un asesor de Grovelab antes de decidir»).
 */
export function ProcesoServicios({ enlace }: ProcesoServiciosProps) {
  const pasos = [
    {
      titulo: "Elige el servicio",
      texto: "Revisa los servicios de esta página y elige el que se ajusta a lo que necesitas.",
    },
    {
      titulo: "Escríbenos",
      texto: enlace.externo
        ? "Abre WhatsApp con el mensaje ya redactado o usa el formulario de contacto."
        : "Escríbenos desde el formulario de contacto.",
    },
    {
      titulo: "Conversa con un asesor",
      texto: "Un asesor de Grovelab te orienta antes de que tomes una decisión.",
    },
  ];

  return (
    <section className={estilos.seccion} aria-labelledby="proceso-titulo">
      <div className={anchoContenedor}>
        <header className={estilos.encabezado}>
          <p className={estilos.rotulo}>Cómo empezar</p>
          <h2 id="proceso-titulo" className={estilos.titulo}>
            Empieza con una consulta a un asesor de Grovelab
          </h2>
        </header>

        <LineaProgresoProceso className={estilos.recorrido}>
          <span className={estilos.eje} aria-hidden="true">
            <span className={estilos.progreso} data-progreso />
          </span>

          <ol className={estilos.pasos}>
            {pasos.map((paso, indice) => (
              <li key={paso.titulo} className={estilos.paso} data-paso data-activo="">
                <span className={estilos.punto} data-punto aria-hidden="true">
                  {indice + 1}
                </span>
                <h3 className={estilos.tituloPaso} data-aparece>
                  {paso.titulo}
                </h3>
                <p className={estilos.textoPaso} data-aparece>
                  {paso.texto}
                </p>
              </li>
            ))}
          </ol>
        </LineaProgresoProceso>

        <AparicionGsap className={estilos.accion}>
          <div data-aparece>
            <BotonServicio enlace={enlace} variante="solido">
              {enlace.externo ? "Consultar por WhatsApp" : "Ir a contacto"}
            </BotonServicio>
          </div>
        </AparicionGsap>
      </div>
    </section>
  );
}
