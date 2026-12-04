"use client";

import { useRef, type ReactNode } from "react";

import aparicion from "@/components/animacion/aparicion-gsap.module.css";
import {
  gsap,
  MOVIMIENTO_NORMAL,
  movimiento,
  prepararAparicion,
  useGSAP,
} from "@/lib/gsap/registro";

type EntradaHeroNosotrosProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Entrada del hero de Nosotros: un solo timeline al cargar.
 * - El titular y la foto principal NO se ocultan nunca (son el LCP): la foto solo se
 *   «asienta» con una escala que vuelve a 1, y el titular se pinta desde el primer cuadro.
 * - Lo secundario (`[data-aparece]`) entra escalonado; la línea `[data-trazo]` se dibuja.
 * Con menos movimiento no se crea nada y todo queda visible y quieto.
 */
export function EntradaHeroNosotros({ children, className = "" }: EntradaHeroNosotrosProps) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bloque = raiz.current;
      if (!bloque) return;

      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_NORMAL, () => {
        const secundarios = gsap.utils.toArray<HTMLElement>("[data-aparece]", bloque);
        const fotos = gsap.utils.toArray<HTMLElement>("[data-asienta]", bloque);
        const trazos = gsap.utils.toArray<HTMLElement>("[data-trazo]", bloque);

        prepararAparicion(bloque, secundarios);

        gsap
          .timeline({ defaults: { ease: movimiento.curva, duration: movimiento.duracion } })
          .from(fotos, { scale: 1.08, duration: 1.4, ease: "power2.out", stagger: 0.15 }, 0)
          .from(trazos, { scaleX: 0, transformOrigin: "0% 50%", duration: 1 }, 0.1)
          .to(
            secundarios,
            {
              autoAlpha: 1,
              y: 0,
              stagger: movimiento.escalon,
              clearProps: "transform,opacity,visibility",
            },
            0.15,
          );
      });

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
