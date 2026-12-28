"use client";

import Link from "next/link";
import { useId, useState, useTransition } from "react";

import { solicitarPedidoProducto } from "@/app/(frontend)/productos/[slug]/actions";
import { abrirCarrito } from "@/lib/pedido/estado-carrito.ts";
import { textoUnidades } from "@/lib/pedido/texto-unidades.ts";
import { usePedido } from "@/lib/pedido/usar-pedido.ts";
import {
  filasDelProducto,
  haySolicitudValida,
  totalUnidades,
} from "@/lib/pedido/solicitud-producto.ts";

import { IconoWhatsApp } from "./icono-whatsapp";
import estilos from "./pedido-producto.module.css";
import { SelectorCantidad } from "./selector-cantidad";

type ResumenPedidoProductoProps = {
  slug: string;
  nombre: string;
  /** `false` si no hay número general: el envío se completa en /pedido (donde se elige zona). */
  solicitudDirecta: boolean;
};

/**
 * «Mi pedido» del producto: presentaciones agregadas con cantidad editable, quitar y el
 * botón «Solicitar pedido por WhatsApp». Solo muestra y envía las filas de este producto;
 * si el pedido trae otros, avisa y remite a /pedido.
 */
export function ResumenPedidoProducto({
  slug,
  nombre,
  solicitudDirecta,
}: ResumenPedidoProductoProps) {
  const { filas, cambiarCantidad, quitar } = usePedido();
  const idTitulo = useId();
  const [pendiente, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState<string | null>(null);

  const propias = filasDelProducto(filas, slug);
  const unidades = totalUnidades(propias);
  const otrosProductos = filas.length - propias.length;

  function solicitar() {
    setError(null);
    setEnviado(null);

    if (!haySolicitudValida(propias)) {
      setError("Agrega al menos una presentación con cantidad para continuar.");
      return;
    }

    const items = propias.map(({ presentacion, cantidad }) => ({
      presentacion,
      cantidad,
    }));
    iniciar(async () => {
      const resultado = await solicitarPedidoProducto({ slug, items });
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      for (const fila of propias) {
        quitar(slug, fila.presentacion);
      }
      setEnviado(resultado.url);
      window.location.assign(resultado.url);
    });
  }

  return (
    <section className={estilos.resumen} aria-labelledby={idTitulo}>
      <div className={estilos.resumenCabecera}>
        <h2 id={idTitulo} className={estilos.resumenTitulo}>
          Mi pedido
        </h2>
        <span
          className={estilos.resumenTotal}
          role="status"
          aria-live="polite"
        >
          {textoUnidades(unidades)}
        </span>
      </div>

      {propias.length === 0 ? (
        <p className={estilos.vacio}>
          Aún no agregaste presentaciones de {nombre}.
        </p>
      ) : (
        <ul className={estilos.filas}>
          {propias.map((fila) => (
            <li key={fila.presentacion} className={estilos.fila}>
              <div className={estilos.filaTexto}>
                <span className={estilos.filaNombre}>{nombre}</span>
                <span className={estilos.filaPresentacion}>
                  Presentación: {fila.presentacion}
                </span>
              </div>
              <div className={estilos.filaControles}>
                <SelectorCantidad
                  compacto
                  valor={fila.cantidad}
                  etiqueta={`Cantidad de ${nombre}, ${fila.presentacion}`}
                  onCambiar={(cantidad) =>
                    cambiarCantidad(slug, fila.presentacion, cantidad)
                  }
                />
                <button
                  type="button"
                  className={estilos.quitar}
                  aria-label={`Quitar ${nombre}, ${fila.presentacion}, del pedido`}
                  onClick={() => quitar(slug, fila.presentacion)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4.5h6V7" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {otrosProductos > 0 ? (
        <p className={estilos.nota}>
          Tu pedido tiene {otrosProductos}{" "}
          {otrosProductos === 1 ? "producto más" : "productos más"}. Este botón
          envía solo {nombre};{" "}
          <button
            type="button"
            className={`${estilos.enlace} ${estilos.enlaceBoton}`}
            onClick={abrirCarrito}
          >
            revisa el pedido completo
          </button>
          .
        </p>
      ) : null}

      <p
        className={estilos.error}
        role={error ? "alert" : undefined}
        hidden={!error}
      >
        {error}
      </p>

      {solicitudDirecta ? (
        <button
          type="button"
          className={`${estilos.boton} ${estilos.botonWhatsApp}`}
          onClick={solicitar}
          disabled={pendiente}
          aria-disabled={propias.length === 0 || undefined}
        >
          <IconoWhatsApp />
          {pendiente
            ? "Preparando tu pedido…"
            : `Solicitar pedido por WhatsApp${unidades > 0 ? ` (${unidades})` : ""}`}
        </button>
      ) : (
        <Link
          href="/pedido"
          className={`${estilos.boton} ${estilos.botonWhatsApp}`}
        >
          <IconoWhatsApp />
          Continuar en mi pedido
        </Link>
      )}

      <p className={estilos.estado} role="status" aria-live="polite">
        {enviado ? (
          <>
            Abrimos WhatsApp con tu pedido. ¿No se abrió?{" "}
            <a
              href={enviado}
              className={estilos.enlace}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir WhatsApp
            </a>
          </>
        ) : null}
      </p>
      <p className={estilos.nota}>
        Un asesor de Grovelab te confirmará precio y disponibilidad por WhatsApp.
      </p>
    </section>
  );
}
