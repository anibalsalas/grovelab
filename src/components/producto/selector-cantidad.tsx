"use client";

import { useId, useState, type KeyboardEvent } from "react";

import { CANTIDAD_MAXIMA, CANTIDAD_MINIMA } from "@/lib/pedido/esquema.ts";
import { acotarCantidad } from "@/lib/pedido/solicitud-producto.ts";

import estilos from "./selector-cantidad.module.css";

type SelectorCantidadProps = {
  valor: number;
  onCambiar: (cantidad: number) => void;
  /** Nombre accesible del grupo, p. ej. «Cantidad de Cuajado, 1 L». */
  etiqueta: string;
  compacto?: boolean;
};

/**
 * Cantidad con − y +, y también editable a mano. El texto escrito se confirma al salir
 * del campo o con Enter; mientras se escribe, el valor del padre no cambia (sin saltos).
 */
export function SelectorCantidad({
  valor,
  onCambiar,
  etiqueta,
  compacto = false,
}: SelectorCantidadProps) {
  const idCampo = useId();
  // `null` = sin editar: el campo muestra siempre el valor real del padre.
  const [borrador, setBorrador] = useState<string | null>(null);

  function confirmar() {
    if (borrador === null) {
      return;
    }
    const escrito = Number.parseInt(borrador, 10);
    setBorrador(null);
    if (Number.isFinite(escrito) && acotarCantidad(escrito) !== valor) {
      onCambiar(acotarCantidad(escrito));
    }
  }

  function alTeclear(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "Enter") {
      evento.preventDefault();
      confirmar();
    }
  }

  return (
    <div
      role="group"
      aria-label={etiqueta}
      className={compacto ? `${estilos.grupo} ${estilos.compacto}` : estilos.grupo}
    >
      <button
        type="button"
        className={estilos.paso}
        aria-label="Disminuir cantidad"
        aria-controls={idCampo}
        disabled={valor <= CANTIDAD_MINIMA}
        onClick={() => onCambiar(acotarCantidad(valor - 1))}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3.5 8h9" />
        </svg>
      </button>
      <input
        id={idCampo}
        className={estilos.campo}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label="Cantidad"
        value={borrador ?? String(valor)}
        onChange={(e) => setBorrador(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onBlur={confirmar}
        onKeyDown={alTeclear}
        onFocus={(e) => e.currentTarget.select()}
      />
      <button
        type="button"
        className={estilos.paso}
        aria-label="Aumentar cantidad"
        aria-controls={idCampo}
        disabled={valor >= CANTIDAD_MAXIMA}
        onClick={() => onCambiar(acotarCantidad(valor + 1))}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3.5 8h9M8 3.5v9" />
        </svg>
      </button>
    </div>
  );
}
