"use client";

import { useFormFields } from "@payloadcms/ui";
import Image from "next/image";
import { useEffect, useState } from "react";

import { idImagenPrincipal } from "@/lib/panel/listados";

import estilos from "./formulario-producto.module.css";

type Foto = { url: string; alt: string };

type Props = {
  /** Campo de relación con Medios del que se toma la imagen: una galería (la primera) o una sola imagen. */
  campo: string;
  /** Rótulo sobre la vista previa: «Miniatura del producto». */
  etiqueta: string;
  /** Qué se muestra cuando aún no hay imagen y dónde se elige. */
  textoVacio: string;
};

/**
 * Vista previa de la imagen principal de un documento (Productos, Cultivos, Categorías) en la tarjeta
 * «Publicación» de la barra lateral. Se actualiza sola si cambias la imagen sin guardar. Solo lee: no modifica nada.
 * Se registra con `campoMiniatura(...)` (`lib/panel/campo-miniatura.ts`).
 */
export function MiniaturaDocumento({ campo, etiqueta, textoVacio }: Props) {
  const idFoto = useFormFields(([campos]) => idImagenPrincipal(campos[campo]?.value));
  // Se guarda junto con el id al que pertenece: si la imagen cambia, la foto vieja no se muestra.
  const [cargada, setCargada] = useState<{ id: string; foto: Foto | null } | null>(null);
  const foto = cargada && cargada.id === idFoto ? cargada.foto : null;

  useEffect(() => {
    if (!idFoto) {
      return;
    }
    const control = new AbortController();
    fetch(`/api/medios/${idFoto}?depth=0`, { signal: control.signal, credentials: "same-origin" })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
      .then((medio: { url?: string | null; alt?: string | null } | null) => {
        setCargada({ id: idFoto, foto: medio?.url ? { url: medio.url, alt: medio.alt ?? "" } : null });
      })
      .catch(() => {
        // Cancelada o sin red: no se muestra vista previa, el formulario sigue igual.
      });
    return () => control.abort();
  }, [idFoto]);

  return (
    <div className={estilos.miniatura}>
      <span className={estilos.miniaturaEtiqueta}>{etiqueta}</span>
      {foto ? (
        <Image src={foto.url} alt={foto.alt} width={320} height={320} sizes="10rem" className={estilos.miniaturaImagen} />
      ) : (
        <p className={estilos.miniaturaVacia}>{textoVacio}</p>
      )}
    </div>
  );
}
