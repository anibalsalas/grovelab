"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useRef,
  useState,
  type PointerEvent as EventoPuntero,
  type ReactNode,
} from "react";

import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";

import estilos from "./imagen-con-lupa.module.css";

/** Ancho de la versión grande que se carga solo al pasar el mouse (está en `deviceSizes`). */
const ANCHO_AMPLIADA = 1200;

/** Misma URL que arma `next/image` (optimizador por defecto), pero en alta resolución. */
function urlAmpliada(url: string): string {
  return `/_next/image?url=${encodeURIComponent(url)}&w=${ANCHO_AMPLIADA}&q=75`;
}

type ImagenConLupaProps = {
  href: string;
  imagen?: ImagenTarjeta | null;
  /** Insignias u otros elementos posicionados sobre la foto. */
  children?: ReactNode;
};

/**
 * Foto del producto con lupa: al pasar el mouse aparece una lente circular que sigue el
 * puntero y muestra esa zona ampliada y en alta resolución (más nítida que la foto de la
 * tarjeta). Es un complemento solo para mouse: en pantallas táctiles y con teclado no
 * aparece, y la foto sigue siendo un enlace a la ficha.
 *
 * Mientras se mueve el puntero solo cambian dos `transform` (sin renders de React ni
 * layout). La imagen grande se pide recién la primera vez que el mouse entra.
 */
export function ImagenConLupa({ href, imagen, children }: ImagenConLupaProps) {
  const medioRef = useRef<HTMLDivElement>(null);
  const lupaRef = useRef<HTMLSpanElement>(null);
  const interiorRef = useRef<HTMLSpanElement>(null);
  const [pedida, setPedida] = useState(false);

  /** Dimensiona el interior de la lupa como la foto, multiplicada por el aumento. */
  function medir() {
    const medio = medioRef.current;
    const lupa = lupaRef.current;
    const interior = interiorRef.current;
    if (!medio || !lupa || !interior) {
      return null;
    }
    const caja = medio.getBoundingClientRect();
    const aumento =
      Number.parseFloat(getComputedStyle(lupa).getPropertyValue("--aumento")) ||
      2.5;
    interior.style.width = `${caja.width * aumento}px`;
    interior.style.height = `${caja.height * aumento}px`;
    return { caja, aumento, lado: lupa.offsetWidth, lupa, interior };
  }

  function mover(evento: EventoPuntero<HTMLDivElement>) {
    const datos = medir();
    if (!datos) {
      return;
    }
    const x = evento.clientX - datos.caja.left;
    const y = evento.clientY - datos.caja.top;
    const mitad = datos.lado / 2;
    // La lente centrada en el puntero; el interior desplazado para que el punto señalado quede al centro.
    datos.lupa.style.transform = `translate(${x - mitad}px, ${y - mitad}px)`;
    datos.interior.style.transform = `translate(${mitad - x * datos.aumento}px, ${mitad - y * datos.aumento}px)`;
  }

  function entrar(evento: EventoPuntero<HTMLDivElement>) {
    if (evento.pointerType !== "mouse" || !imagen) {
      return;
    }
    setPedida(true);
    mover(evento);
    lupaRef.current?.setAttribute("data-visible", "true");
  }

  function salir() {
    lupaRef.current?.setAttribute("data-visible", "false");
  }

  return (
    <div
      ref={medioRef}
      className={estilos.medio}
      onPointerEnter={entrar}
      onPointerMove={(evento) => {
        if (evento.pointerType === "mouse" && imagen) {
          mover(evento);
        }
      }}
      onPointerLeave={salir}
    >
      {/* La foto también lleva a la ficha, pero el enlace con nombre es el del título. */}
      <Link
        href={href}
        className={estilos.lienzo}
        tabIndex={-1}
        aria-hidden="true"
      >
        <span className={estilos.arco} aria-hidden="true" />
        {imagen ? (
          // Foto de envase completa (`contain`); el blanco de la foto se funde con el fondo.
          <Image
            src={imagen.url}
            alt=""
            fill
            sizes="(min-width: 72rem) 25vw, (min-width: 48rem) 33vw, 100vw"
            className={estilos.imagen}
          />
        ) : (
          <svg
            className={estilos.sinImagen}
            viewBox="0 0 48 48"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M24 44V22M24 26C14 26 8 20 8 11c9 0 16 4 16 15ZM24 32c8 0 16-5 16-14-9 0-16 5-16 14Z" />
          </svg>
        )}
      </Link>

      {imagen ? (
        <span
          ref={lupaRef}
          className={estilos.lupa}
          data-visible="false"
          aria-hidden="true"
        >
          <span ref={interiorRef} className={estilos.interior}>
            {pedida ? (
              // eslint-disable-next-line @next/next/no-img-element -- ya es la URL del optimizador de next/image, en otro tamaño
              <img
                src={urlAmpliada(imagen.url)}
                alt=""
                decoding="async"
                draggable={false}
                className={estilos.imagenAmpliada}
              />
            ) : null}
          </span>
        </span>
      ) : null}

      {children}
    </div>
  );
}
