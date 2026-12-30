"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { ParallaxGsap } from "@/components/animacion/parallax-gsap";
import { CintaSeccion } from "@/components/layout/cinta-seccion";
import { anchoContenedor } from "@/lib/clases-sitio";
import {
  ordenarAlfabeticamente,
  type CultivoCatalogo,
} from "@/lib/cultivos/catalogo-cultivos.ts";

import estilos from "./cta-cultivos.module.css";
import { IconoChat, IconoFlecha } from "./iconos-cultivos";

type CtaCultivosProps = {
  cultivos: CultivoCatalogo[];
  /** Enlace `wa.me` genérico; `null` si el número de WhatsApp no está configurado. */
  enlaceGeneral: string | null;
};

/**
 * Cierre comercial. El botón principal abre WhatsApp con el número corporativo; si la persona
 * elige su cultivo, el mensaje lo nombra. Sin número configurado, lleva a /contacto.
 */
export function CtaCultivos({ cultivos, enlaceGeneral }: CtaCultivosProps) {
  const idSelector = useId();
  const [slug, setSlug] = useState("");
  const ordenados = useMemo(() => ordenarAlfabeticamente(cultivos), [cultivos]);

  const elegido = ordenados.find((cultivo) => cultivo.slug === slug);
  const enlace = elegido?.enlaceConsulta ?? enlaceGeneral;

  return (
    <CintaSeccion tono="marca" contenedor={false} className={estilos.banda}>
      <ParallaxGsap className={estilos.decoracion} decorativo>
        <span className={estilos.resplandor} data-parallax="40" />
        <span className={estilos.arcoGrande} data-parallax="28" />
        <span className={estilos.arcoMedio} data-parallax="16" />
      </ParallaxGsap>

      <section
        aria-labelledby="cta-cultivos-titulo"
        className={`${anchoContenedor} ${estilos.contenido}`}
      >
        <AparicionGsap className={estilos.rejilla}>
          <div className={estilos.texto} data-aparece>
            <h2
              id="cta-cultivos-titulo"
              className="font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight"
            >
              ¿Necesitas una solución para tu cultivo?
            </h2>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-fondo/95">
              Cuéntanos qué cultivo trabajas y un especialista te orienta con los productos
              disponibles.
            </p>
          </div>

          <div className={estilos.acciones}>
            <div data-aparece className={estilos.selector}>
              <label htmlFor={idSelector} className={estilos.etiqueta}>
                Mi cultivo (opcional)
              </label>
              <select
                id={idSelector}
                value={slug}
                onChange={(evento) => setSlug(evento.target.value)}
                className={estilos.seleccion}
              >
                <option value="">Elige un cultivo</option>
                {ordenados.map((cultivo) => (
                  <option key={cultivo.slug} value={cultivo.slug}>
                    {cultivo.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div data-aparece className={estilos.botones}>
              {enlace ? (
                <a
                  href={enlace}
                  className={estilos.boton}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconoChat className={estilos.icono} />
                  Consultar con un especialista
                  <span className="sr-only"> (se abre WhatsApp en una pestaña nueva)</span>
                </a>
              ) : null}
              <Link
                href="/contacto"
                className={`${estilos.boton} ${enlace ? estilos.botonContorno : ""}`}
              >
                Ir a Contacto
                <IconoFlecha className={estilos.icono} />
              </Link>
            </div>
          </div>
        </AparicionGsap>
      </section>

      <span className={estilos.borde} aria-hidden="true" />
    </CintaSeccion>
  );
}
