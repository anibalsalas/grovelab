"use client";

import { useSyncExternalStore } from "react";

/**
 * Estado de la interfaz del carrito lateral («Mi pedido»): abierto o cerrado y el aviso
 * discreto al agregar. Las filas del pedido viven en `usar-pedido.ts`; esto solo es la
 * interfaz y se comparte entre todas las islas de la página igual que ese almacén
 * (un módulo con `useSyncExternalStore`, sin proveedor ni dependencias nuevas).
 */

/** Id del botón «Mi pedido» de la cabecera: respaldo para devolver el foco al cerrar. */
export const ID_BOTON_CARRITO = "boton-carrito";

export type AvisoCarrito = { id: number; texto: string };

export type EstadoCarrito = {
  abierto: boolean;
  aviso: AvisoCarrito | null;
  /** Sube con cada producto agregado; la cifra de la cabecera lo usa para su microanimación. */
  pulso: number;
  /** Cuenta las aperturas: el contenido se monta de nuevo en cada una (vista y avisos limpios). */
  aperturas: number;
};

const ESTADO_INICIAL: EstadoCarrito = {
  abierto: false,
  aviso: null,
  pulso: 0,
  aperturas: 0,
};

let estado: EstadoCarrito = ESTADO_INICIAL;
let siguienteAviso = 1;
let origenDelFoco: HTMLElement | null = null;
const oyentes = new Set<() => void>();

function cambiar(parcial: Partial<EstadoCarrito>) {
  estado = { ...estado, ...parcial };
  for (const oyente of oyentes) {
    oyente();
  }
}

function suscribir(oyente: () => void): () => void {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

/** Abre el carrito y recuerda quién lo pidió para devolverle el foco al cerrar. */
export function abrirCarrito() {
  if (estado.abierto) {
    return;
  }
  origenDelFoco =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  cambiar({ abierto: true, aviso: null, aperturas: estado.aperturas + 1 });
}

export function cerrarCarrito() {
  if (!estado.abierto) {
    return;
  }
  cambiar({ abierto: false });
}

/** Quién tenía el foco al abrir; `null` si ya no está en la página. */
export function origenDelFocoVigente(): HTMLElement | null {
  return origenDelFoco?.isConnected ? origenDelFoco : null;
}

/** Confirmación discreta: no abre el carrito, deja seguir agregando. */
export function mostrarAviso(texto: string) {
  cambiar({
    aviso: { id: siguienteAviso++, texto },
    pulso: estado.pulso + 1,
  });
}

export function descartarAviso(id: number) {
  if (estado.aviso?.id === id) {
    cambiar({ aviso: null });
  }
}

export function useEstadoCarrito(): EstadoCarrito {
  return useSyncExternalStore(
    suscribir,
    () => estado,
    () => ESTADO_INICIAL,
  );
}
