"use client";

import { useEffect, useState } from "react";

import {
  abrirCarrito,
  descartarAviso,
  useEstadoCarrito,
} from "@/lib/pedido/estado-carrito.ts";

import estilos from "./aviso-carrito.module.css";

/** Cuánto permanece el aviso; se detiene mientras haya puntero o foco encima. */
const MS_VISIBLE = 6000;

/**
 * Confirmación discreta al agregar un producto: no abre el carrito ni quita el foco de donde
 * estaba la persona. La región viva (`aria-live`) existe siempre, así el lector de pantalla
 * anuncia el texto cuando aparece.
 */
export function AvisoCarrito() {
  const { aviso, abierto } = useEstadoCarrito();
  // Id del aviso detenido por el puntero o el foco; un aviso nuevo nunca nace detenido.
  const [detenidoId, setDetenidoId] = useState<number | null>(null);
  const id = aviso?.id;
  const detenido = id !== undefined && detenidoId === id;

  useEffect(() => {
    if (id === undefined || detenido) {
      return;
    }
    const temporizador = setTimeout(() => descartarAviso(id), MS_VISIBLE);
    return () => clearTimeout(temporizador);
  }, [id, detenido]);

  return (
    // Región viva sin `role="status"`: así no se confunde con otros estados de la página.
    <div className={estilos.zona} aria-live="polite" aria-atomic="true">
      {aviso && !abierto ? (
        <div
          key={aviso.id}
          className={estilos.aviso}
          onMouseEnter={() => setDetenidoId(aviso.id)}
          onMouseLeave={() => setDetenidoId(null)}
          onFocus={() => setDetenidoId(aviso.id)}
          onBlur={() => setDetenidoId(null)}
        >
          <svg
            className={estilos.visto}
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
          <p className={estilos.texto}>{aviso.texto}</p>
          <button type="button" className={estilos.accion} onClick={abrirCarrito}>
            Ver mi pedido
          </button>
          <button
            type="button"
            className={estilos.cerrar}
            aria-label="Cerrar aviso"
            onClick={() => descartarAviso(aviso.id)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}
