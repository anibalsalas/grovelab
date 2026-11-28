"use client";

import { useRef, type ReactNode } from "react";

import {
  gsap,
  MOVIMIENTO_NORMAL,
  movimiento,
  prepararAparicion,
  useGSAP,
} from "@/lib/gsap/registro";

import estilos from "./aparicion-gsap.module.css";

type AparicionGsapProps = {
  /** Contenido de servidor; los elementos a animar llevan el atributo `data-aparece`. */
  children: ReactNode;
  className?: string;
  /** Posición del disparador, formato ScrollTrigger («borde-trigger borde-ventana»). */
  inicio?: string;
  /** Segundos entre un elemento y el siguiente. */
  separacion?: number;
};

/**
 * Entrada escalonada al desplazarse: un `timeline` con `stagger` sobre todos los
 * `[data-aparece]` del bloque, disparado una sola vez por ScrollTrigger.
 * Con `prefers-reduced-motion` no se crea nada: el contenido se ve completo y quieto.
 */
export function AparicionGsap({
  children,
  className = "",
  inicio = "top 82%",
  separacion = movimiento.escalon,
}: AparicionGsapProps) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bloque = raiz.current;
      if (!bloque) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_NORMAL, () => {
        const objetivos = gsap.utils.toArray<HTMLElement>(
          "[data-aparece]",
          bloque,
        );
        if (objetivos.length === 0) {
          return;
        }

        prepararAparicion(bloque, objetivos);

        gsap
          .timeline({
            scrollTrigger: { trigger: bloque, start: inicio, once: true },
          })
          .to(objetivos, {
            autoAlpha: 1,
            y: 0,
            duration: movimiento.duracion,
            ease: movimiento.curva,
            stagger: separacion,
            // Devuelve el control del `transform` al CSS (hover de tarjetas, etc.).
            clearProps: "transform,opacity,visibility",
          });
      });

      return () => mm.revert();
    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className={`${estilos.raiz} ${className}`.trim()}>
      {children}
    </div>
  );
}
