import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";
import { RUTA_CONTACTO, type EnlaceConsulta } from "@/lib/servicios/enlaces-servicios";

import { BotonServicio } from "./boton-servicio";
import estilos from "./cta-servicios.module.css";
import { SelectorServicioCta, type OpcionConsulta } from "./selector-servicio-cta";

type CtaServiciosProps = {
  /** Una opción por consulta (la general y cada servicio). Vacía si no hay WhatsApp configurado. */
  opciones: OpcionConsulta[];
};

/**
 * Cierre comercial. Con WhatsApp configurado, la persona elige el servicio y el botón abre
 * la conversación con ese mensaje; sin WhatsApp, el botón principal lleva a Contacto. El
 * secundario siempre lleva a Contacto. Franja en tinta del logo, como el hero (cierra el
 * recorrido); el fondo lleva la misma ruta del hero, ya completa.
 */
export function CtaServicios({ opciones }: CtaServiciosProps) {
  const contacto: EnlaceConsulta = { href: RUTA_CONTACTO, externo: false };
  const hayWhatsapp = opciones.length > 0;

  return (
    <section className={estilos.seccion} aria-labelledby="cta-servicios-titulo">
      <svg className={estilos.ruta} viewBox="0 0 800 300" fill="none" aria-hidden="true" focusable="false">
        <path d="M0 260 C 160 260, 220 120, 400 150 S 640 250, 800 60" className={estilos.rutaTrazo} />
      </svg>

      <div className={anchoContenedor}>
        <AparicionGsap className={estilos.contenido}>
          <div className={estilos.texto} data-aparece>
            <h2 id="cta-servicios-titulo" className={estilos.titulo}>
              Habla con un asesor de Grovelab
            </h2>
            <p className={estilos.bajada}>
              {hayWhatsapp
                ? "Elige el servicio y abrimos WhatsApp con el mensaje ya redactado."
                : "Escríbenos desde el formulario de contacto y te orientamos."}
            </p>
          </div>

          <div className={estilos.panel} data-aparece>
            {hayWhatsapp ? (
              <SelectorServicioCta opciones={opciones} />
            ) : (
              <BotonServicio enlace={contacto} variante="claro">
                Solicitar asesoría
              </BotonServicio>
            )}
            <BotonServicio enlace={contacto} variante="claroContorno" conIcono={false}>
              Ir a Contacto
            </BotonServicio>
          </div>
        </AparicionGsap>
      </div>
    </section>
  );
}
