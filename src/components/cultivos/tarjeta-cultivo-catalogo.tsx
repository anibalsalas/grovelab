"use client";

import Image from "next/image";
import Link from "next/link";

import {
  textoProductos,
  urlProductosDeCultivo,
  type CultivoCatalogo,
} from "@/lib/cultivos/catalogo-cultivos.ts";

import { useConsultaCultivo } from "./consulta-cultivo";
import { IconoChat, IconoFlecha, IconoHoja } from "./iconos-cultivos";
import estilos from "./tarjeta-cultivo-catalogo.module.css";

type TarjetaCultivoCatalogoProps = {
  cultivo: CultivoCatalogo;
  /** `destacada` es más alta y lleva el texto sobre la foto; `grilla` es la del catálogo completo. */
  variante?: "grilla" | "destacada";
  /** Atributo que busca la animación del contenedor: `lista` (lotes al desplazarse) o `aparece`. */
  animacion?: "lista" | "aparece";
};

const SIZES = {
  grilla: "(min-width: 70rem) 17rem, (min-width: 48rem) 30vw, 46vw",
  destacada: "(min-width: 56rem) 22rem, 90vw",
} as const;

/**
 * Tarjeta fotográfica de un cultivo. Con productos publicados es un enlace a /productos con el
 * filtro ya aplicado; sin ellos es un botón que abre el aviso con la salida a WhatsApp. Un solo
 * elemento interactivo por tarjeta: se recorre con Tab y se activa con Enter (y Espacio, en botón).
 */
export function TarjetaCultivoCatalogo({
  cultivo,
  variante = "grilla",
  animacion = "lista",
}: TarjetaCultivoCatalogoProps) {
  const { abrir } = useConsultaCultivo();
  const conProductos = cultivo.totalProductos > 0;

  const contenido = (
    <>
      <span className={estilos.marco}>
        {cultivo.imagen ? (
          <Image
            src={cultivo.imagen.url}
            alt={cultivo.imagen.alt?.trim() ?? ""}
            fill
            sizes={SIZES[variante]}
            className={estilos.foto}
          />
        ) : (
          <span className={estilos.marcador} aria-hidden="true">
            <IconoHoja className={estilos.hojaMarcador} />
          </span>
        )}
        <span className={estilos.velo} aria-hidden="true" />
      </span>
      <span className={estilos.cuerpo}>
        <span className={estilos.nombre}>{cultivo.nombre}</span>
        <span className={estilos.conteo}>{textoProductos(cultivo.totalProductos)}</span>
        <span className={estilos.cta}>
          {conProductos ? "Ver soluciones" : "Consultar con un especialista"}
          {conProductos ? (
            <IconoFlecha className={estilos.icono} />
          ) : (
            <IconoChat className={estilos.icono} />
          )}
        </span>
      </span>
    </>
  );

  const atributo = animacion === "aparece" ? { "data-aparece": true } : { "data-tarjeta": true };

  return (
    <li className={`${estilos.tarjeta} ${estilos[variante]}`} {...atributo}>
      {conProductos ? (
        <Link href={urlProductosDeCultivo(cultivo.slug)} className={estilos.enlace}>
          {contenido}
        </Link>
      ) : (
        <button
          type="button"
          className={estilos.enlace}
          aria-haspopup="dialog"
          onClick={() => abrir(cultivo)}
        >
          {contenido}
        </button>
      )}
    </li>
  );
}
