"use client";

import { useRef, type ReactNode } from "react";

import aparicion from "@/components/animacion/aparicion-gsap.module.css";
import {
  gsap,
  MOVIMIENTO_NORMAL,
  movimiento,
  PANTALLA_ANCHA,
  prepararAparicion,
  useGSAP,
} from "@/lib/gsap/registro";

type LineaProgresoProcesoProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Pasos conectados por una línea que se llena al desplazarse (`scrub`).
 * - `[data-progreso]`: la línea. Horizontal (`scaleX`) en pantalla ancha, vertical (`scaleY`) en celular.
 * - `[data-paso]`: cada paso; dentro, `[data-punto]` es su marcador y `[data-aparece]` su contenido.
 * Un paso se activa (`data-activo`) y muestra su contenido cuando la línea llega a su marcador.
 * Sin JavaScript o con menos movimiento no se crea nada: la línea y los pasos se ven completos.
 */
export function LineaProgresoProceso({ children, className = "" }: LineaProgresoProcesoProps) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bloque = raiz.current;
      if (!bloque) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          ancho: `${PANTALLA_ANCHA} and ${MOVIMIENTO_NORMAL}`,
          angosto: `(max-width: 55.99rem) and ${MOVIMIENTO_NORMAL}`,
        },
        (contexto) => {
          const horizontal = Boolean(contexto.conditions?.ancho);
          const progreso = bloque.querySelector<HTMLElement>("[data-progreso]");
          const pasos = gsap.utils.toArray<HTMLElement>("[data-paso]", bloque);
          if (!progreso || pasos.length === 0) return;

          const entradas = pasos.map((paso) => {
            const piezas = gsap.utils.toArray<HTMLElement>("[data-aparece]", paso);
            return {
              paso,
              punto: paso.querySelector<HTMLElement>("[data-punto]"),
              piezas,
              activado: false,
              umbral: 0,
            };
          });

          prepararAparicion(
            bloque,
            entradas.flatMap((entrada) => entrada.piezas),
          );
          pasos.forEach((paso) => paso.removeAttribute("data-activo"));

          /** Fracción de la línea en la que está cada marcador (0 = inicio, 1 = final). */
          const medir = () => {
            const caja = bloque.getBoundingClientRect();
            const largo = horizontal ? caja.width : caja.height;
            entradas.forEach((entrada) => {
              const marcador = (entrada.punto ?? entrada.paso).getBoundingClientRect();
              const centro = horizontal
                ? marcador.left + marcador.width / 2 - caja.left
                : marcador.top + marcador.height / 2 - caja.top;
              entrada.umbral = largo > 0 ? Math.max(0.001, centro / largo) : 0.001;
            });
          };

          const activar = (entrada: (typeof entradas)[number]) => {
            entrada.activado = true;
            entrada.paso.setAttribute("data-activo", "");
            gsap.to(entrada.piezas, {
              autoAlpha: 1,
              y: 0,
              duration: movimiento.duracion,
              ease: movimiento.curva,
              stagger: movimiento.escalon,
              clearProps: "transform,opacity,visibility",
            });
          };

          gsap.fromTo(
            progreso,
            horizontal ? { scaleX: 0 } : { scaleY: 0 },
            {
              ...(horizontal ? { scaleX: 1 } : { scaleY: 1 }),
              ease: "none",
              transformOrigin: horizontal ? "0% 50%" : "50% 0%",
              scrollTrigger: {
                trigger: bloque,
                start: horizontal ? "top 70%" : "top 65%",
                end: horizontal ? "bottom 55%" : "bottom 60%",
                scrub: 0.6,
                onRefresh: medir,
                onUpdate: (self) => {
                  entradas.forEach((entrada) => {
                    if (!entrada.activado && self.progress >= entrada.umbral) {
                      activar(entrada);
                    }
                  });
                },
              },
            },
          );

          return () => {
            // Al revertir (cambio de tamaño o de preferencia), todo queda activo y visible.
            pasos.forEach((paso) => paso.setAttribute("data-activo", ""));
          };
        },
      );

      return () => mm.revert();
    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className={`${aparicion.raiz} ${className}`.trim()}>
      {children}
    </div>
  );
}
