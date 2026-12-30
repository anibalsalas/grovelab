"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import estilos from "./pestanas-producto.module.css";

export type Pestana = {
  id: string;
  etiqueta: string;
  /** Contenido ya renderizado en el servidor; llega completo en el HTML aunque la pestaña esté oculta. */
  contenido: ReactNode;
};

type PestanasProductoProps = {
  pestanas: Pestana[];
  etiquetaLista: string;
};

/**
 * Pestañas accesibles (patrón WAI-ARIA «Tabs» con activación automática): flechas,
 * Inicio y Fin mueven la selección; solo la pestaña activa entra en el orden de Tab.
 * Los paneles inactivos usan `hidden`, así que no se leen ni se enfocan, pero su
 * contenido sigue en el HTML.
 */
export function PestanasProducto({
  pestanas,
  etiquetaLista,
}: PestanasProductoProps) {
  const base = useId();
  const [activa, setActiva] = useState(pestanas[0]?.id ?? "");
  const botones = useRef(new Map<string, HTMLButtonElement>());

  function seleccionar(id: string) {
    setActiva(id);
    botones.current.get(id)?.focus();
  }

  function alTeclear(evento: KeyboardEvent<HTMLDivElement>) {
    const indice = pestanas.findIndex((p) => p.id === activa);
    let destino: number | null = null;
    if (evento.key === "ArrowRight") {
      destino = (indice + 1) % pestanas.length;
    } else if (evento.key === "ArrowLeft") {
      destino = (indice - 1 + pestanas.length) % pestanas.length;
    } else if (evento.key === "Home") {
      destino = 0;
    } else if (evento.key === "End") {
      destino = pestanas.length - 1;
    }
    if (destino !== null) {
      evento.preventDefault();
      const siguiente = pestanas[destino];
      if (siguiente) {
        seleccionar(siguiente.id);
      }
    }
  }

  if (pestanas.length === 0) {
    return null;
  }

  return (
    <div className={estilos.contenedor}>
      <div
        role="tablist"
        aria-label={etiquetaLista}
        className={estilos.lista}
        onKeyDown={alTeclear}
      >
        {pestanas.map((pestana) => {
          const seleccionada = pestana.id === activa;
          return (
            <button
              key={pestana.id}
              ref={(nodo) => {
                if (nodo) {
                  botones.current.set(pestana.id, nodo);
                } else {
                  botones.current.delete(pestana.id);
                }
              }}
              type="button"
              role="tab"
              id={`${base}-pestana-${pestana.id}`}
              aria-selected={seleccionada}
              aria-controls={`${base}-panel-${pestana.id}`}
              tabIndex={seleccionada ? 0 : -1}
              className={estilos.pestana}
              onClick={() => setActiva(pestana.id)}
            >
              {pestana.etiqueta}
            </button>
          );
        })}
      </div>

      {pestanas.map((pestana) => (
        <div
          key={pestana.id}
          role="tabpanel"
          id={`${base}-panel-${pestana.id}`}
          aria-labelledby={`${base}-pestana-${pestana.id}`}
          hidden={pestana.id !== activa}
          tabIndex={0}
          className={estilos.panel}
        >
          {pestana.contenido}
        </div>
      ))}
    </div>
  );
}
