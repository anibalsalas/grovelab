"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Nombre accesible para las casillas de selección de los listados (plan 07, F8-T02).
 *
 * Payload 3.92 pinta cada casilla con `aria-label=""` y `aria-labelledby` apuntando a la propia casilla, así que un
 * lector de pantalla anuncia «casilla de verificación» sin decir de qué fila es (axe: regla `label`, crítica). No hay
 * opción de configuración para corregirlo, y es un `input`, así que CSS tampoco sirve: este proveedor, registrado
 * una sola vez en `admin.components.providers`, completa el nombre cuando aparece una tabla. Solo escribe atributos
 * (no cambia el comportamiento de la casilla) y se detiene si Payload lo corrige algún día (no pisa un nombre propio).
 */

const TODAS = "select-all";

function etiquetar() {
  for (const caja of document.querySelectorAll<HTMLInputElement>("table input[type='checkbox']")) {
    const etiquetaPropia = caja.getAttribute("aria-label")?.trim();
    const esMia = caja.dataset.etiquetaGrovelab === "1";
    if (etiquetaPropia && !esMia) {
      continue;
    }
    let etiqueta: string;
    if (caja.id === TODAS) {
      etiqueta = caja.checked ? "Deseleccionar todas las filas" : "Seleccionar todas las filas";
    } else {
      const nombre = caja.closest("tr")?.querySelector("a")?.textContent?.trim();
      etiqueta = nombre ? `Seleccionar «${nombre}»` : "Seleccionar fila";
    }
    if (caja.getAttribute("aria-label") !== etiqueta) {
      caja.setAttribute("aria-label", etiqueta);
    }
    // `aria-labelledby` apunta a la propia casilla y anula el `aria-label`: se quita.
    caja.removeAttribute("aria-labelledby");
    caja.dataset.etiquetaGrovelab = "1";
  }
}

export function EtiquetasSeleccion({ children }: { children?: ReactNode }) {
  useEffect(() => {
    let pendiente = 0;
    const programar = () => {
      cancelAnimationFrame(pendiente);
      pendiente = requestAnimationFrame(etiquetar);
    };
    programar();
    // Solo cambios de estructura (aparece una tabla, cambia de página o de filtro) y de estado de la casilla.
    const observador = new MutationObserver(programar);
    observador.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("change", programar);
    return () => {
      cancelAnimationFrame(pendiente);
      observador.disconnect();
      document.removeEventListener("change", programar);
    };
  }, []);

  return <>{children}</>;
}
