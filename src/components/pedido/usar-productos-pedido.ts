"use client";

import { useCallback, useEffect, useState } from "react";

import {
  consultarProductosPedido,
  type ProductoNoDisponible,
  type ProductoPedido,
} from "@/app/(frontend)/pedido/actions";
import type { FilaPedido } from "@/lib/pedido/esquema.ts";

/**
 * Última lectura del servidor, compartida entre aperturas del carrito: al volver a abrirlo
 * se ven de inmediato los nombres y las fotos, y la consulta los refresca.
 */
let ultimaLectura: Map<string, ProductoPedido> | null = null;

type Entrada = {
  filas: readonly FilaPedido[];
  /** Solo consulta cuando la vista que lo usa está visible (p. ej. el carrito abierto). */
  activo: boolean;
  quitar: (slug: string, presentacion: string) => void;
};

/**
 * Datos actuales de los productos que hay en «Mi pedido» (nombre, foto, presentaciones
 * vigentes). Lo guardado en el navegador no es confiable: se vuelve a leer en el servidor y
 * se retira, con un aviso, lo que ya no se puede pedir (despublicado, sin «Admite pedido»
 * o con una presentación que ya no existe). Lo comparten `/pedido` y el carrito lateral.
 */
export function useProductosPedido({ filas, activo, quitar }: Entrada) {
  const [productos, setProductos] = useState<Map<string, ProductoPedido> | null>(
    ultimaLectura,
  );
  const [avisos, setAvisos] = useState<string[]>([]);

  const agregarAvisos = useCallback((nuevos: readonly string[]) => {
    if (nuevos.length > 0) {
      setAvisos((previos) => [...new Set([...previos, ...nuevos])]);
    }
  }, []);

  const descartarAvisos = useCallback(() => setAvisos([]), []);

  /** Quita del pedido lo que el servidor reportó como no disponible al enviar. */
  const retirarNoDisponibles = useCallback(
    (items: readonly ProductoNoDisponible[]) => {
      for (const item of items) {
        quitar(item.slug, item.presentacion);
      }
      agregarAvisos(items.map((item) => item.motivo));
    },
    [quitar, agregarAvisos],
  );

  const claveSlugs = [...new Set(filas.map((f) => f.slug))].sort().join("|");

  useEffect(() => {
    if (!activo || claveSlugs === "") {
      return;
    }
    let vigente = true;
    consultarProductosPedido(claveSlugs.split("|"))
      .then((lista) => {
        if (!vigente) {
          return;
        }
        const mapa = new Map(lista.map((p) => [p.slug, p]));
        ultimaLectura = mapa;
        setProductos(mapa);

        const nuevosAvisos: string[] = [];
        for (const fila of filas) {
          const producto = mapa.get(fila.slug);
          if (!producto) {
            nuevosAvisos.push(
              "Un producto de tu pedido ya no está disponible y lo quitamos.",
            );
            quitar(fila.slug, fila.presentacion);
          } else if (!producto.presentaciones.includes(fila.presentacion)) {
            nuevosAvisos.push(
              `La presentación ${fila.presentacion} de ${producto.nombre} ya no está disponible y la quitamos de tu pedido.`,
            );
            quitar(fila.slug, fila.presentacion);
          }
        }
        agregarAvisos(nuevosAvisos);
      })
      .catch(() => {
        // Sin conexión: se muestra la lista guardada, con el nombre genérico.
      });
    return () => {
      vigente = false;
    };
    // `filas`, `quitar` y `agregarAvisos` se leen al resolver; la clave de slugs decide cuándo reconsultar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activo, claveSlugs]);

  return { productos, avisos, agregarAvisos, descartarAvisos, retirarNoDisponibles };
}
