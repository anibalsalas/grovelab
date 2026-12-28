"use client";

import {
  ID_BOTON_CARRITO,
  abrirCarrito,
  useEstadoCarrito,
} from "@/lib/pedido/estado-carrito.ts";
import { totalUnidades } from "@/lib/pedido/solicitud-producto.ts";
import { textoUnidades } from "@/lib/pedido/texto-unidades.ts";
import { usePedido } from "@/lib/pedido/usar-pedido.ts";

import estilos from "./pedido.module.css";

/**
 * Botón «Mi pedido» de la cabecera: siempre disponible durante la navegación, abre el carrito
 * lateral y muestra el total de unidades. En el servidor y en la hidratación el pedido está
 * vacío (sin cifra), así el HTML coincide. La cifra hace un pequeño salto cuando se agrega algo.
 */
export function ContadorPedido({ className = "" }: { className?: string }) {
  const { filas } = usePedido();
  const { abierto, pulso } = useEstadoCarrito();
  const unidades = totalUnidades(filas);

  return (
    <button
      id={ID_BOTON_CARRITO}
      type="button"
      className={`${estilos.contador} ${className}`.trim()}
      aria-haspopup="dialog"
      aria-expanded={abierto}
      aria-label={
        unidades === 0
          ? "Mi pedido, vacío"
          : `Mi pedido, ${textoUnidades(unidades)}`
      }
      onClick={abrirCarrito}
    >
      <svg
        className={estilos.iconoCarrito}
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M6 8h12l1 12H5L6 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      <span className={estilos.etiquetaContador} aria-hidden="true">
        Mi pedido
      </span>
      {unidades > 0 ? (
        // `key` por pulso: cada producto agregado reinicia el salto de la cifra.
        <span
          key={pulso}
          className={`${estilos.cifra} ${pulso > 0 ? estilos.cifraSalta : ""}`.trim()}
          aria-hidden="true"
        >
          {unidades}
        </span>
      ) : null}
    </button>
  );
}
