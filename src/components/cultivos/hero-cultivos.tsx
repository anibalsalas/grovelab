"use client";

import Image from "next/image";
import { useId, useRef } from "react";

import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";
import { anchoContenedor } from "@/lib/clases-sitio";
import {
  gsap,
  MOVIMIENTO_NORMAL,
  PANTALLA_ANCHA,
  prepararAparicion,
  useGSAP,
} from "@/lib/gsap/registro";

import estilos from "./hero-cultivos.module.css";
import { IconoChat, IconoFlecha } from "./iconos-cultivos";

export type FotoHero = { slug: string; nombre: string; imagen: ImagenTarjeta };

type HeroCultivosProps = {
  fotos: FotoHero[];
  totalCultivos: number;
  totalConProductos: number;
  /** Enlace `wa.me`; `null` si el número no está configurado (entonces no se muestra el botón). */
  enlaceConsulta: string | null;
};

/** Desplazamiento de cada foto en el parallax (px, de −d a +d); la de en medio se mueve más. */
const PARALLAX = [18, 30, 14] as const;

/**
 * Banner del catálogo de cultivos: texto a la izquierda y un mosaico de tres fotografías reales
 * a la derecha. La entrada es un `timeline` de GSAP (texto, fotos y un leve zoom que se asienta);
 * en pantalla ancha, cada foto se mueve apenas con el desplazamiento (parallax moderado).
 * El contenido está siempre en el HTML; con menos movimiento todo queda quieto y visible.
 */
export function HeroCultivos({
  fotos,
  totalCultivos,
  totalConProductos,
  enlaceConsulta,
}: HeroCultivosProps) {
  const idTitulo = useId();
  const raiz = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const hero = raiz.current;
      if (!hero) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOVIMIENTO_NORMAL, () => {
        const textos = gsap.utils.toArray<HTMLElement>("[data-aparece]", hero);
        const marcos = gsap.utils.toArray<HTMLElement>("[data-foto]", hero);
        const imagenes = gsap.utils.toArray<HTMLElement>("[data-foto] img", hero);

        prepararAparicion(hero, [...textos, ...marcos]);
        gsap.set(imagenes, { scale: 1.14 });

        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .to(textos, {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            clearProps: "transform,opacity,visibility",
          })
          .to(
            marcos,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.14,
              clearProps: "transform,opacity,visibility",
            },
            0.25,
          )
          .to(imagenes, { scale: 1, duration: 1.6, ease: "power2.out", stagger: 0.14 }, 0.25);
      });

      mm.add(`${PANTALLA_ANCHA} and ${MOVIMIENTO_NORMAL}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-parallax]", hero).forEach((capa) => {
          const distancia = Number(capa.dataset.parallax) || 0;
          gsap.fromTo(
            capa,
            { y: -distancia },
            {
              y: distancia,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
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
    <section ref={raiz} className={estilos.hero} aria-labelledby={idTitulo}>
      <span className={estilos.resplandor} aria-hidden="true" />
      <span className={estilos.arco} aria-hidden="true" />

      <div className={`${anchoContenedor} ${estilos.rejilla}`}>
        <div className={estilos.texto}>
          <p className={estilos.etiqueta} data-aparece>
            Catálogo por cultivo
          </p>
          <h1
            id={idTitulo}
            className="font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight"
            data-aparece
          >
            Soluciones para tu cultivo
          </h1>
          <p className={estilos.lead} data-aparece>
            Busca tu cultivo y mira los productos Grovelab publicados para él. Si aún no hay
            uno, un especialista te orienta.
          </p>

          <ul className={estilos.cifras} data-aparece>
            <li>
              <strong>{totalCultivos}</strong> cultivos en el catálogo
            </li>
            <li>
              <strong>{totalConProductos}</strong> con productos publicados
            </li>
          </ul>

          <div className={estilos.acciones} data-aparece>
            <a href="#catalogo-cultivos" className={estilos.botonClaro}>
              Buscar mi cultivo
              <IconoFlecha className={estilos.icono} />
            </a>
            {enlaceConsulta ? (
              <a
                href={enlaceConsulta}
                className={estilos.botonContorno}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconoChat className={estilos.icono} />
                Consultar con un especialista
                <span className="sr-only"> (se abre WhatsApp en una pestaña nueva)</span>
              </a>
            ) : null}
          </div>
        </div>

        {fotos.length > 0 ? (
          <div className={estilos.mosaico}>
            {fotos.map((foto, indice) => (
              <figure
                key={foto.slug}
                className={`${estilos.foto} ${estilos[`foto${indice}`] ?? ""}`}
                data-foto
              >
                <span className={estilos.capa} data-parallax={PARALLAX[indice] ?? 14}>
                  <Image
                    src={foto.imagen.url}
                    alt={foto.imagen.alt?.trim() ?? ""}
                    fill
                    sizes="(min-width: 56rem) 18rem, 30vw"
                    loading="eager"
                    // Solo la foto central (índice 1, la más grande del mosaico) es candidata a
                    // LCP; las otras dos no compiten por prioridad de descarga (plan 08, F3-T04).
                    fetchPriority={indice === 1 ? "high" : undefined}
                    className={estilos.imagen}
                  />
                </span>
                <figcaption className={estilos.leyenda}>{foto.nombre}</figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
