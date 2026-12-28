"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { CultivoCatalogo } from "@/lib/cultivos/catalogo-cultivos.ts";

import { IconoCerrar, IconoChat } from "./iconos-cultivos";
import estilos from "./consulta-cultivo.module.css";

type ConsultaCultivoContexto = {
  /** Abre el aviso de un cultivo sin productos publicados, con la salida a WhatsApp. */
  abrir: (cultivo: CultivoCatalogo) => void;
};

const Contexto = createContext<ConsultaCultivoContexto | null>(null);

export function useConsultaCultivo(): ConsultaCultivoContexto {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("useConsultaCultivo debe usarse dentro de <ConsultaCultivoProvider>.");
  }
  return contexto;
}

/**
 * Un solo `<dialog>` para toda la página. Se abre al elegir un cultivo que todavía no tiene
 * productos publicados: avisa con claridad y ofrece asesoría por WhatsApp con un mensaje que
 * nombra el cultivo. `showModal()` da gratis el foco atrapado, Escape y el regreso del foco
 * a la tarjeta que lo abrió.
 */
export function ConsultaCultivoProvider({ children }: { children: ReactNode }) {
  const idTitulo = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [cultivo, setCultivo] = useState<CultivoCatalogo | null>(null);

  const abrir = useCallback((elegido: CultivoCatalogo) => setCultivo(elegido), []);
  const valor = useMemo(() => ({ abrir }), [abrir]);

  useEffect(() => {
    const elemento = dialogo.current;
    if (cultivo && elemento && !elemento.open) {
      elemento.showModal();
    }
  }, [cultivo]);

  function cerrar() {
    dialogo.current?.close();
  }

  return (
    <Contexto.Provider value={valor}>
      {children}
      <dialog
        ref={dialogo}
        className={estilos.dialogo}
        // El <h2 id={idTitulo}> solo existe en el DOM cuando hay cultivo: apuntar ahí siempre
        // dejaba el diálogo cerrado sin nombre accesible (plan 08, F4-T01).
        aria-labelledby={cultivo ? idTitulo : undefined}
        onClose={() => setCultivo(null)}
        // Un clic sobre el propio <dialog> (no sobre su contenido) es un clic en el fondo.
        onClick={(evento) => {
          if (evento.target === evento.currentTarget) {
            cerrar();
          }
        }}
      >
        {cultivo ? (
          <div className={estilos.contenido}>
            <button
              type="button"
              className={estilos.cerrar}
              onClick={cerrar}
              aria-label="Cerrar"
            >
              <IconoCerrar />
            </button>
            <p className={estilos.etiqueta}>Cultivo: {cultivo.nombre}</p>
            <h2 id={idTitulo} className="font-titular text-h2 font-semibold leading-[var(--token-interlineado-h2)] tracking-tight text-marca">
              Aún no hay productos publicados para este cultivo
            </h2>
            <p className="mt-3 leading-relaxed">
              Todavía no tenemos productos publicados asociados a {cultivo.nombre.toLowerCase()}.
              Cuéntanos qué necesitas y un especialista te orienta.
            </p>
            <div className={estilos.acciones}>
              {cultivo.enlaceConsulta ? (
                <a
                  href={cultivo.enlaceConsulta}
                  className={estilos.principal}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconoChat className={estilos.icono} />
                  Consultar con un especialista
                  <span className="sr-only"> (se abre WhatsApp en una pestaña nueva)</span>
                </a>
              ) : null}
              <Link href="/contacto" className={estilos.secundario}>
                Ir a Contacto
              </Link>
            </div>
          </div>
        ) : null}
      </dialog>
    </Contexto.Provider>
  );
}
