import Image from "next/image";
import Link from "next/link";

import { NombreCompartido } from "@/components/animacion/nombre-compartido";
import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";
import { nombreTransicionProducto } from "@/lib/nombres-transicion.ts";

import estilos from "./tarjeta-producto-destacada.module.css";

/**
 * `vertical`: imagen arriba. `horizontal`: imagen a un lado (desde 40 rem; en celular
 * se apila). `destacada`: vertical y alta, para llenar el alto de la fila en la composición.
 */
export type FormatoTarjeta = "vertical" | "horizontal" | "destacada";

type TarjetaProductoDestacadaProps = {
  slug: string;
  nombre: string;
  resumen?: string | null;
  imagen?: ImagenTarjeta | null;
  formato?: FormatoTarjeta;
};

/**
 * Tarjeta de producto de la portada: la foto del envase manda. Es una sola zona
 * de enlace (toda la tarjeta), con el mismo nombre compartido que la ficha para
 * que la transición entre páginas siga funcionando.
 */
export function TarjetaProductoDestacada({
  slug,
  nombre,
  resumen,
  imagen,
  formato = "vertical",
}: TarjetaProductoDestacadaProps) {
  return (
    <Link
      href={`/productos/${slug}`}
      className={estilos.tarjeta}
      data-formato={formato}
    >
      <div className={estilos.lienzo}>
        <span className={estilos.arco} aria-hidden="true" />
        {imagen ? (
          // Foto de envase: completa (`contain`); el blanco de la foto se funde con el
          // fondo (`multiply`) para que no se vea un recuadro.
          <Image
            src={imagen.url}
            alt={imagen.alt?.trim() || nombre}
            fill
            sizes="(min-width: 56rem) 40vw, (min-width: 40rem) 50vw, 100vw"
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
      </div>

      <div className={estilos.cuerpo}>
        <NombreCompartido nombre={nombreTransicionProducto(slug)}>
          <span className={estilos.nombre}>{nombre}</span>
        </NombreCompartido>
        {resumen ? <p className={estilos.resumen}>{resumen}</p> : null}
        <span className={estilos.accion}>
          Ver producto
          <svg
            className={estilos.flecha}
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
