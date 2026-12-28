"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef } from "react";

import {
  ID_BOTON_CARRITO,
  cerrarCarrito,
  origenDelFocoVigente,
  useEstadoCarrito,
} from "@/lib/pedido/estado-carrito.ts";

import estilos from "./carrito-lateral.module.css";
import { ContenidoCarrito } from "./contenido-carrito";
import type { OpcionLista } from "./formulario-envio";

type CarritoLateralProps = {
  zonas: readonly OpcionLista[];
  cultivos: readonly OpcionLista[];
  conPolitica: boolean;
};

/**
 * Drawer «Mi pedido», desde la derecha. Usa `<dialog>` modal nativo: el navegador atrapa
 * el foco, deja inerte el fondo, cierra con Escape y lo devuelve a quien lo abrió. Aquí se
 * añade lo que no hace solo: cierre al pulsar el fondo, bloqueo del desplazamiento de la
 * página (sin saltos por la barra de scroll) y cierre al cambiar de ruta.
 */
export function CarritoLateral({
  zonas,
  cultivos,
  conPolitica,
}: CarritoLateralProps) {
  const { abierto, aperturas } = useEstadoCarrito();
  const pathname = usePathname();
  const idTitulo = useId();
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const cargadoEn = useRef(0);

  useEffect(() => {
    cargadoEn.current = Date.now();
  }, []);

  // El estado manda; el elemento nativo se sincroniza.
  useEffect(() => {
    const dialogo = dialogoRef.current;
    if (!dialogo) {
      return;
    }
    if (abierto && !dialogo.open) {
      dialogo.showModal();
    } else if (!abierto && dialogo.open) {
      dialogo.close();
    }
  }, [abierto]);

  // Bloqueo del desplazamiento de la página mientras está abierto.
  useEffect(() => {
    if (!abierto) {
      return;
    }
    const raiz = document.documentElement;
    const anterior = {
      overflow: raiz.style.overflow,
      relleno: raiz.style.paddingRight,
    };
    const anchoBarra = window.innerWidth - raiz.clientWidth;
    raiz.style.overflow = "hidden";
    if (anchoBarra > 0) {
      raiz.style.paddingRight = `${anchoBarra}px`;
    }
    return () => {
      raiz.style.overflow = anterior.overflow;
      raiz.style.paddingRight = anterior.relleno;
    };
  }, [abierto]);

  // Navegar a otra página cierra el carrito.
  useEffect(() => {
    cerrarCarrito();
  }, [pathname]);

  function alCerrarse() {
    // Escape, el botón y el fondo llegan aquí: se sincroniza el estado y se devuelve el foco.
    cerrarCarrito();
    (
      origenDelFocoVigente() ?? document.getElementById(ID_BOTON_CARRITO)
    )?.focus();
  }

  return (
    <dialog
      ref={dialogoRef}
      className={estilos.dialogo}
      aria-labelledby={idTitulo}
      onClose={alCerrarse}
      onClick={(evento) => {
        // El panel ocupa todo el diálogo: un clic sobre el propio diálogo es un clic en el fondo.
        if (evento.target === evento.currentTarget) {
          dialogoRef.current?.close();
        }
      }}
    >
      <div className={estilos.panel}>
        <ContenidoCarrito
          key={aperturas}
          zonas={zonas}
          cultivos={cultivos}
          conPolitica={conPolitica}
          abierto={abierto}
          onCerrar={() => dialogoRef.current?.close()}
          msDesdeCarga={() => Date.now() - cargadoEn.current}
          idTitulo={idTitulo}
        />
      </div>
    </dialog>
  );
}
