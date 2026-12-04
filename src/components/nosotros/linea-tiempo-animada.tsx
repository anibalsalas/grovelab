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

type LineaTiempoAnimadaProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Momento principal de la página: la línea de la trayectoria se llena mientras se
 * desplaza (`scrub`) y cada hito aparece cuando la línea lo alcanza.
 * - `[data-progreso]`: la línea que se llena (solo `scaleY`).
 * - `[data-hito]`: cada hito; dentro, `[data-punto]` es su marcador.
 * Sin JavaScript o con menos movimiento, la línea se ve completa y los hitos quietos.
 */
export function LineaTiempoAnimada({ children, className = "" }: LineaTiempoAnimadaProps) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bloque = raiz.current;
      if (!bloque) return;

      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_NORMAL, () => {
        const progreso = bloque.querySelector<HTMLElement>("[data-progreso]");
        const hitos = gsap.utils.toArray<HTMLElement>("[data-hito]", bloque);
        const contenidos = hitos.flatMap((hito) =>
          gsap.utils.toArray<HTMLElement>("[data-aparece]", hito),
        );

        prepararAparicion(bloque, contenidos);

        if (progreso) {
          gsap.fromTo(
            progreso,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              transformOrigin: "50% 0%",
              scrollTrigger: {
                trigger: bloque,
                start: "top 70%",
                end: "bottom 60%",
                scrub: 0.6,
              },
            },
          );
        }

        hitos.forEach((hito) => {
          const punto = hito.querySelector<HTMLElement>("[data-punto]");
          const piezas = gsap.utils.toArray<HTMLElement>("[data-aparece]", hito);
          const tl = gsap.timeline({
            scrollTrigger: { trigger: hito, start: "top 72%", once: true },
          });
          if (punto) {
            tl.from(punto, { scale: 0, duration: 0.5, ease: "back.out(1.6)" });
          }
          tl.to(
            piezas,
            {
              autoAlpha: 1,
              y: 0,
              duration: movimiento.duracion,
              ease: movimiento.curva,
              stagger: movimiento.escalon,
              clearProps: "transform,opacity,visibility",
            },
            punto ? "<0.1" : 0,
          );
        });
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
