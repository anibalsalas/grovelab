import type { ReactNode } from "react";

import { EncabezadoSeccion } from "@/components/encabezado-seccion";

import { AnimacionHistoria } from "./animacion-historia";
import { EscenaCultivo } from "./escena-cultivo";
import estilos from "./historia-cultivo.module.css";

export type PasoHistoria = {
  numero: string;
  titulo: string;
  texto: string;
};

type HistoriaCultivoProps = {
  pasos: readonly PasoHistoria[];
  /** Botones o enlaces bajo los pasos (llegan ya resueltos desde la página). */
  acciones?: ReactNode;
};

/**
 * «Del suelo a la cosecha»: la escena del cultivo queda fija y la planta crece
 * mientras se leen los tres pasos. Todo el texto es HTML real (lista ordenada).
 */
export function HistoriaCultivo({ pasos, acciones }: HistoriaCultivoProps) {
  return (
    <section aria-labelledby="historia-titulo">
      <AnimacionHistoria className={estilos.historia}>
        <EncabezadoSeccion
          id="historia-titulo"
          destacado="Nuestra historia"
          titulo="Del suelo a la cosecha"
          descripcion="Formulaciones pensadas para cada etapa del cultivo, con asesoría técnica de campo."
        />

        <div className={estilos.cuerpo}>
          <div className={estilos.escenario} data-aparece>
            <EscenaCultivo />
          </div>

          <div className={estilos.columnaPasos} data-pasos>
            <div className={estilos.linea} aria-hidden="true">
              <span className={estilos.lineaProgreso} data-parte="linea" />
            </div>
            <ol className={estilos.pasos}>
              {pasos.map((paso) => (
                <li
                  key={paso.numero}
                  className={estilos.paso}
                  data-paso
                  data-aparece
                >
                  <span className={estilos.marcador} aria-hidden="true">
                    {paso.numero}
                  </span>
                  <h3 className="font-titular text-h3 font-semibold leading-[var(--token-interlineado-h3)] text-marca">
                    {paso.titulo}
                  </h3>
                  <p className="mt-2 max-w-prose text-lg leading-relaxed text-texto/90">
                    {paso.texto}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {acciones ? <div className={estilos.acciones}>{acciones}</div> : null}
      </AnimacionHistoria>
    </section>
  );
}
