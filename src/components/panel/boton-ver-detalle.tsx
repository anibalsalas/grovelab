"use client";

import { useEffect, useRef } from "react";

import { fijarSeleccion } from "@/lib/panel/seleccion-detalle";

import estilos from "./listado-pedidos.module.css";
import { useSeleccionDetalle } from "./usar-seleccion-detalle";

type Props = { id: string; numero: string };

/**
 * Botón «Ver detalle» de cada fila: abre el panel lateral con ese pedido sin salir del listado y marca
 * la fila (atributo `data-seleccionado`, que estiliza panel-edicion.css). El número del pedido sigue
 * siendo un enlace a la pantalla completa.
 */
export function BotonVerDetalle({ id, numero }: Props) {
  const seleccion = useSeleccionDetalle();
  const boton = useRef<HTMLButtonElement>(null);
  const activo = seleccion.id === id;

  useEffect(() => {
    const fila = boton.current?.closest("tr");
    if (!fila) {
      return;
    }
    fila.toggleAttribute("data-seleccionado", activo);
    return () => fila.removeAttribute("data-seleccionado");
  }, [activo]);

  return (
    <button
      ref={boton}
      type="button"
      className={estilos.verDetalle}
      aria-label={`Ver detalle del pedido ${numero}`}
      aria-expanded={activo}
      aria-controls="panel-detalle-pedido"
      onClick={(evento) => fijarSeleccion(activo ? null : id, evento.currentTarget)}
    >
      Ver detalle
    </button>
  );
}
