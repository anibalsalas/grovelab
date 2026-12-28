"use client";

import { useRef } from "react";

import { gsap, MOVIMIENTO_NORMAL, ScrollTrigger, useGSAP } from "@/lib/gsap/registro";

type ContadorAnimadoProps = {
  valor: number;
  /** Desde dónde cuenta; por omisión, 0. */
  desde?: number;
  className?: string;
};

/**
 * Cifra que cuenta hasta su valor la primera vez que entra en pantalla.
 * El HTML del servidor ya trae el valor final: sin JavaScript o con menos movimiento
 * siempre se lee el dato real. Al desmontar, también vuelve al valor real.
 * El padre usa `tabular-nums` para que el ancho no cambie mientras cuenta (sin CLS).
 */
export function ContadorAnimado({ valor, desde = 0, className }: ContadorAnimadoProps) {
  const nodo = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = nodo.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_NORMAL, () => {
        const estado = { n: desde };
        const pintar = () => {
          el.textContent = String(Math.round(estado.n));
        };
        pintar();

        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () => {
            gsap.to(estado, { n: valor, duration: 1.6, ease: "power2.out", onUpdate: pintar });
          },
        });

        return () => {
          el.textContent = String(valor);
        };
      });

      return () => mm.revert();
    },
    { dependencies: [valor, desde] },
  );

  // Los lectores de pantalla leen siempre el valor final, nunca las cifras intermedias.
  return (
    <>
      <span ref={nodo} className={className} aria-hidden="true">
        {valor}
      </span>
      <span className="sr-only">{valor}</span>
    </>
  );
}
