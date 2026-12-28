"use client";

import { useSyncExternalStore } from "react";

import {
  obtenerSeleccion,
  SELECCION_VACIA,
  suscribirSeleccion,
  type SeleccionDetalle,
} from "@/lib/panel/seleccion-detalle";

/** Pedido seleccionado en el listado (ver `lib/panel/seleccion-detalle.ts`). */
export function useSeleccionDetalle(): SeleccionDetalle {
  return useSyncExternalStore(suscribirSeleccion, obtenerSeleccion, () => SELECCION_VACIA);
}
