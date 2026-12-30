"use client";

import { useId, useState } from "react";

import { BotonServicio } from "./boton-servicio";
import estilos from "./cta-servicios.module.css";

export type OpcionConsulta = {
  id: string;
  etiqueta: string;
  /** Enlace `wa.me` ya armado en el servidor, con el mensaje de este servicio codificado. */
  href: string;
};

type SelectorServicioCtaProps = {
  opciones: OpcionConsulta[];
};

/**
 * Elige sobre qué servicio consultar y actualiza el botón de WhatsApp con el mensaje de ese
 * servicio. Los enlaces llegan armados del servidor (el número no se maneja aquí). Sin
 * JavaScript queda seleccionada la primera opción y el botón funciona igual.
 */
export function SelectorServicioCta({ opciones }: SelectorServicioCtaProps) {
  const nombre = useId();
  const [elegida, setElegida] = useState(opciones[0]?.id);
  const actual = opciones.find((opcion) => opcion.id === elegida) ?? opciones[0];

  if (!actual) {
    return null;
  }

  return (
    <div className={estilos.selector}>
      <fieldset className={estilos.grupo}>
        <legend className={estilos.leyenda}>¿Sobre qué quieres consultar?</legend>
        <div className={estilos.opciones}>
          {opciones.map((opcion) => (
            <label key={opcion.id} className={estilos.opcion}>
              <input
                type="radio"
                name={nombre}
                value={opcion.id}
                checked={opcion.id === actual.id}
                onChange={() => setElegida(opcion.id)}
                className={estilos.radio}
              />
              <span className={estilos.etiqueta}>{opcion.etiqueta}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <BotonServicio enlace={{ href: actual.href, externo: true }} variante="claro">
        Solicitar asesoría por WhatsApp
      </BotonServicio>
    </div>
  );
}
