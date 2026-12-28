"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import estilos from "./galeria-producto.module.css";

export type ImagenGaleria = {
  id: number | string;
  url: string;
  alt: string;
};

type GaleriaProductoProps = {
  imagenes: ImagenGaleria[];
  nombre: string;
};

/**
 * Imagen principal del envase (completa, `contain`), miniaturas si hay más de una y zoom:
 * «Ampliar imagen» abre un `<dialog>` nativo (foco atrapado y Esc de serie) donde la
 * foto se acerca y se desplaza. Las fotos son contenido real: llevan `alt`.
 */
export function GaleriaProducto({ imagenes, nombre }: GaleriaProductoProps) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [indice, setIndice] = useState(0);
  const [acercada, setAcercada] = useState(false);

  const actual = imagenes[indice] ?? imagenes[0];
  if (!actual) {
    return null;
  }

  function abrir() {
    setAcercada(false);
    dialogo.current?.showModal();
  }

  function cerrar() {
    dialogo.current?.close();
  }

  return (
    <div className={estilos.galeria}>
      <div className={estilos.principal}>
        {/* `key` reinicia la animación de entrada al cambiar de foto. */}
        <div key={actual.id} className={estilos.foto}>
          <Image
            src={actual.url}
            alt={actual.alt}
            fill
            loading="eager"
            fetchPriority="high"
            // La columna real mide como máximo ~508 px (32rem): "40vw" pedía casi el doble
            // entre 56 y 64rem y la foto salía borrosa (plan 08, F3-T02).
            sizes="(min-width: 64rem) 32rem, 100vw"
            className={estilos.imagen}
          />
        </div>
        <button type="button" className={estilos.ampliar} onClick={abrir}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="10.5" cy="10.5" r="6" />
            <path d="M15 15l5 5M10.5 8v5M8 10.5h5" />
          </svg>
          Ampliar imagen
          <span className="sr-only">de {nombre}</span>
        </button>
      </div>

      {imagenes.length > 1 ? (
        <ul className={estilos.miniaturas} aria-label="Imágenes del producto">
          {imagenes.map((imagen, i) => (
            <li key={imagen.id}>
              <button
                type="button"
                className={estilos.miniatura}
                aria-label={`Ver imagen ${i + 1} de ${imagenes.length}`}
                aria-pressed={i === indice}
                onClick={() => setIndice(i)}
              >
                <Image
                  src={imagen.url}
                  alt=""
                  fill
                  sizes="5rem"
                  className={estilos.imagen}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <dialog
        ref={dialogo}
        className={estilos.dialogo}
        aria-label={`Imagen ampliada de ${nombre}`}
        onClick={(evento) => {
          // Clic en el fondo (el propio <dialog>, no su contenido) cierra.
          if (evento.target === evento.currentTarget) {
            cerrar();
          }
        }}
      >
        <div className={estilos.barra}>
          <button
            type="button"
            className={estilos.accion}
            aria-pressed={acercada}
            onClick={() => setAcercada((v) => !v)}
          >
            {acercada ? "Alejar" : "Acercar"}
          </button>
          <button type="button" className={estilos.accion} onClick={cerrar}>
            Cerrar
          </button>
        </div>
        <div className={estilos.lienzo} tabIndex={0}>
          <div
            className={
              acercada ? `${estilos.zoom} ${estilos.zoomActivo}` : estilos.zoom
            }
          >
            <Image
              src={actual.url}
              alt={actual.alt}
              fill
              sizes="(min-width: 56rem) 60rem, 100vw"
              className={estilos.imagen}
            />
          </div>
        </div>
      </dialog>
    </div>
  );
}
