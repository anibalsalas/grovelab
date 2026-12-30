"use client";

import { useRef, type ReactNode } from "react";

import aparicion from "@/components/animacion/aparicion-gsap.module.css";
import {
  gsap,
  MOVIMIENTO_NORMAL,
  movimiento,
  PANTALLA_ANCHA,
  prepararAparicion,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap/registro";

type AnimacionHistoriaProps = {
  children: ReactNode;
  className?: string;
};

type Parte = (nombre: string) => HTMLElement[];

/**
 * Crece la planta en tres etapas de igual duración (1 unidad cada una) para que
 * coincidan con los tres pasos del texto. Cada etapa es un timeline propio.
 */
function construirCrecimiento(
  raiz: HTMLElement,
  vars: gsap.TimelineVars = {},
): gsap.core.Timeline {
  const parte: Parte = (nombre) =>
    gsap.utils.toArray<HTMLElement>(`[data-parte="${nombre}"]`, raiz);

  const suelo = gsap
    .timeline()
    .from(parte("semilla"), {
      scale: 0,
      transformOrigin: "50% 50%",
      duration: 0.4,
      ease: "power2.out",
    })
    .from(
      parte("raiz"),
      { strokeDashoffset: 1, duration: 0.8, stagger: 0.15, ease: "power1.inOut" },
      ">-0.1",
    )
    .from(
      parte("nutriente"),
      {
        scale: 0,
        autoAlpha: 0,
        transformOrigin: "50% 50%",
        duration: 0.3,
        stagger: 0.08,
      },
      "<0.2",
    );

  const crecimiento = gsap
    .timeline()
    .from(parte("tallo"), {
      strokeDashoffset: 1,
      duration: 0.9,
      ease: "power1.inOut",
    })
    .from(
      parte("hoja"),
      {
        scale: 0,
        transformOrigin: (_indice: number, el: HTMLElement) =>
          el.dataset.origen ?? "50% 100%",
        duration: 0.4,
        stagger: 0.2,
        ease: "power2.out",
      },
      "<0.35",
    )
    .from(
      parte("halo"),
      { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 100%", duration: 0.7 },
      ">-0.2",
    );

  const cosecha = gsap
    .timeline()
    .from(parte("rama"), {
      strokeDashoffset: 1,
      duration: 0.5,
      stagger: 0.1,
      ease: "power1.inOut",
    })
    .from(
      parte("fruto"),
      {
        scale: 0,
        transformOrigin: "50% 50%",
        duration: 0.4,
        stagger: 0.12,
        ease: "power2.out",
      },
      "<0.3",
    )
    .from(parte("calido"), { autoAlpha: 0, duration: 0.8 }, 0)
    .from(parte("sol"), { y: 40, scale: 0.85, duration: 0.9, ease: "power2.out" }, 0);

  suelo.duration(1);
  crecimiento.duration(1);
  cosecha.duration(1);

  return gsap
    .timeline({ defaults: { ease: "none" }, ...vars })
    .add(suelo, 0)
    .add(crecimiento, 1)
    .add(cosecha, 2)
    .fromTo(
      parte("linea"),
      { scaleY: 0, transformOrigin: "50% 0%" },
      { scaleY: 1, duration: 3 },
      0,
    );
}

/**
 * Controlador de «Del suelo a la cosecha». El marcado llega completo desde el servidor;
 * aquí solo se anima.
 *  - Pantalla ancha: la planta crece según el scroll (`scrub`) mientras la escena
 *    queda fija, y el paso que se está leyendo se marca con `data-activo`.
 *  - Celular: sin escena fija ni scrub; la planta crece una vez al aparecer.
 *  - Movimiento reducido: no se crea nada; se ve la planta completa y los tres pasos.
 */
export function AnimacionHistoria({
  children,
  className = "",
}: AnimacionHistoriaProps) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bloque = raiz.current;
      if (!bloque) {
        return;
      }

      const escena = bloque.querySelector<HTMLElement>("[data-escena]");
      const columnaPasos = bloque.querySelector<HTMLElement>("[data-pasos]");
      const pasos = gsap.utils.toArray<HTMLElement>("[data-paso]", bloque);
      const entradas = gsap.utils.toArray<HTMLElement>(
        "[data-aparece]",
        bloque,
      );
      if (!escena || !columnaPasos || pasos.length === 0) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        { ancha: `${PANTALLA_ANCHA} and ${MOVIMIENTO_NORMAL}`, movil: MOVIMIENTO_NORMAL },
        (contexto) => {
          const ancha = Boolean(contexto.conditions?.ancha);

          prepararAparicion(bloque, entradas);
          gsap.to(entradas, {
            autoAlpha: 1,
            y: 0,
            duration: movimiento.duracion,
            ease: movimiento.curva,
            stagger: movimiento.escalon,
            scrollTrigger: { trigger: bloque, start: "top 80%", once: true },
            clearProps: "transform,opacity,visibility",
          });

          if (ancha) {
            bloque.dataset.modo = "progresivo";

            // Los pasos se encienden con el mismo progreso del timeline: el paso i
            // coincide con la etapa i por construcción, sin medir alturas aparte.
            let activo = -1;
            const marcar = (indice: number) => {
              if (indice === activo) {
                return;
              }
              activo = indice;
              pasos.forEach((paso, i) => {
                paso.toggleAttribute("data-hecho", i <= indice);
                paso.toggleAttribute("data-activo", i === indice);
              });
            };

            construirCrecimiento(bloque, {
              scrollTrigger: {
                trigger: columnaPasos,
                start: "top 60%",
                end: "bottom 88%",
                scrub: 0.6,
                onUpdate: (disparador) =>
                  marcar(
                    Math.min(
                      pasos.length - 1,
                      Math.floor(disparador.progress * pasos.length),
                    ),
                  ),
              },
            });
          } else {
            const crecimiento = construirCrecimiento(bloque, { paused: true });
            ScrollTrigger.create({
              trigger: escena,
              start: "top 78%",
              once: true,
              onEnter: () => {
                crecimiento.duration(4.5).play();
              },
            });
          }

          return () => {
            delete bloque.dataset.modo;
            pasos.forEach((paso) => {
              paso.removeAttribute("data-activo");
              paso.removeAttribute("data-hecho");
            });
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
