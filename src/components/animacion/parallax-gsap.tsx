"use client";

import { useRef, type ReactNode } from "react";

import {
  gsap,
  MOVIMIENTO_NORMAL,
  PANTALLA_ANCHA,
  useGSAP,
} from "@/lib/gsap/registro";

type ParallaxGsapProps = {
  /** Contenido de servidor; las capas decorativas llevan `data-parallax="<px>"`. */
  children: ReactNode;
  className?: string;
  /** Si las capas son puramente decorativas, se ocultan a lectores de pantalla. */
  decorativo?: boolean;
};

/**
 * Parallax moderado: cada `[data-parallax="N"]` se desplaza de `-N` a `+N` px mientras
 * el bloque cruza la ventana (`scrub`). Solo en pantalla ancha y sin movimiento
 * reducido; en celular y con menos movimiento las capas quedan quietas.
 * Las capas deben ser decorativas (`aria-hidden`).
 */
export function ParallaxGsap({
  children,
  className = "",
  decorativo = false,
}: ParallaxGsapProps) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bloque = raiz.current;
      if (!bloque) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(`${PANTALLA_ANCHA} and ${MOVIMIENTO_NORMAL}`, () => {
        const capas = gsap.utils.toArray<HTMLElement>(
          "[data-parallax]",
          bloque,
        );
        capas.forEach((capa) => {
          const distancia = Number(capa.dataset.parallax) || 0;
          gsap.fromTo(
            capa,
            { y: -distancia },
            {
              y: distancia,
              ease: "none",
              scrollTrigger: {
                trigger: bloque,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: raiz },
  );

  return (
    <div
      ref={raiz}
      className={className}
      aria-hidden={decorativo ? true : undefined}
    >
      {children}
    </div>
  );
}
