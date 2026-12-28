"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { NombreCompartido } from "@/components/animacion/nombre-compartido";
import { SelectorPresentacion } from "@/components/pedido/selector-presentacion";
import { SelectorCantidad } from "@/components/producto/selector-cantidad";
import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";
import { LIMITE_FILAS } from "@/lib/pedido/esquema.ts";
import { mostrarAviso } from "@/lib/pedido/estado-carrito.ts";
import {
  acotarCantidad,
  filasDelProducto,
  totalUnidades,
} from "@/lib/pedido/solicitud-producto.ts";
import { textoUnidades } from "@/lib/pedido/texto-unidades.ts";
import { nombreTransicionProducto } from "@/lib/nombres-transicion.ts";
import { usePedido } from "@/lib/pedido/usar-pedido.ts";

import { ImagenConLupa } from "./imagen-con-lupa";
import estilos from "./tarjeta-solucion.module.css";

/** Cuánto dura el «Agregado» del botón antes de volver a su texto. */
const MS_CONFIRMACION = 1800;

export type AccesoSolucion =
  | {
      tipo: "pedido";
      /** Ya resueltas en el servidor; sin ninguna cargada llega «A consultar con el asesor». */
      presentaciones: readonly string[];
    }
  | {
      /** Producto sin «Admite pedido» o sin destino de WhatsApp: se consulta por el canal existente. */
      tipo: "consulta";
      href: string;
      externo: boolean;
    };

type TarjetaSolucionProps = {
  slug: string;
  nombre: string;
  categoria?: string | null;
  resumen?: string | null;
  imagen?: ImagenTarjeta | null;
  acceso: AccesoSolucion;
};

function IconoBolsa() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={estilos.icono}>
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

function IconoVisto() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={`${estilos.icono} ${estilos.iconoVisto}`}
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/** «N unidades en tu pedido» sobre la foto; no existe hasta que el producto está en el carrito. */
function InsigniaEnPedido({ slug }: { slug: string }) {
  const { filas } = usePedido();
  const unidades = totalUnidades(filasDelProducto(filas, slug));
  if (unidades === 0) {
    return null;
  }
  return (
    <span className={estilos.enPedido}>{textoUnidades(unidades)} en tu pedido</span>
  );
}

function ControlesPedido({
  slug,
  nombre,
  presentaciones,
}: {
  slug: string;
  nombre: string;
  presentaciones: readonly string[];
}) {
  const { filas, agregar } = usePedido();
  const idError = useId();
  const [seleccion, setSeleccion] = useState<string | null>(
    presentaciones[0] ?? null,
  );
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [agregado, setAgregado] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const yaEnPedido =
    seleccion !== null &&
    filas.some((f) => f.slug === slug && f.presentacion === seleccion);
  const sinCupo = filas.length >= LIMITE_FILAS && !yaEnPedido;

  function alAgregar() {
    if (seleccion === null) {
      setError("Elige una presentación.");
      return;
    }
    const unidades = acotarCantidad(cantidad);
    const resultado = agregar({
      slug,
      presentacion: seleccion,
      cantidad: unidades,
    });

    if (resultado === "agregado") {
      setError(null);
      setCantidad(1);
      setAgregado(true);
      clearTimeout(temporizador.current);
      temporizador.current = setTimeout(
        () => setAgregado(false),
        MS_CONFIRMACION,
      );
      mostrarAviso(`${nombre}, ${seleccion} × ${unidades}, agregado a tu pedido.`);
    } else if (resultado === "lleno") {
      setError(
        `Tu pedido ya tiene ${LIMITE_FILAS} líneas. Envíalo o quita alguna.`,
      );
    } else if (resultado === "no-guardado") {
      setError("No pudimos guardar tu pedido en este navegador.");
    } else {
      setError("Revisa la presentación y la cantidad.");
    }
  }

  return (
    <div className={estilos.controles}>
      <SelectorPresentacion
        producto={nombre}
        opciones={presentaciones}
        valor={seleccion}
        onCambiar={(presentacion) => {
          setSeleccion(presentacion);
          setError(null);
        }}
      />

      <div className={estilos.compra}>
        <SelectorCantidad
          compacto
          valor={cantidad}
          etiqueta={`Cantidad de ${nombre}${seleccion ? `, ${seleccion}` : ""}`}
          onCambiar={(nueva) => {
            setCantidad(nueva);
            setError(null);
          }}
        />
        <button
          type="button"
          className={estilos.agregar}
          data-agregado={agregado || undefined}
          disabled={sinCupo}
          aria-describedby={error ? idError : undefined}
          onClick={alAgregar}
        >
          {agregado ? <IconoVisto /> : <IconoBolsa />}
          <span>{agregado ? "Agregado" : "Agregar al carrito"}</span>
          <span className="sr-only"> {nombre}</span>
        </button>
      </div>

      <p
        id={idError}
        className={estilos.error}
        role={error ? "alert" : undefined}
        hidden={!error}
      >
        {error}
      </p>

      {sinCupo ? (
        <p className={estilos.aviso}>
          Tu pedido ya tiene {LIMITE_FILAS} líneas. Envíalo o quita alguna para
          agregar más.
        </p>
      ) : null}
    </div>
  );
}

/**
 * Tarjeta comercial de un producto destacado: foto protagonista, presentación, cantidad y
 * «Agregar al carrito» sobre el carrito global (`usePedido`). Estilos en CSS Module:
 * capas de hover, `@keyframes` de confirmación y estados de los controles.
 */
export function TarjetaSolucion({
  slug,
  nombre,
  categoria,
  resumen,
  imagen,
  acceso,
}: TarjetaSolucionProps) {
  const idNombre = useId();
  const enlaceFicha = `/productos/${slug}`;

  return (
    <article className={estilos.tarjeta} aria-labelledby={idNombre}>
      <ImagenConLupa href={enlaceFicha} imagen={imagen}>
        {acceso.tipo === "pedido" ? <InsigniaEnPedido slug={slug} /> : null}
      </ImagenConLupa>

      <div className={estilos.cuerpo}>
        {categoria ? <p className={estilos.categoria}>{categoria}</p> : null}
        <h3 id={idNombre} className={estilos.nombre}>
          <Link href={enlaceFicha} className={estilos.enlaceNombre}>
            <NombreCompartido nombre={nombreTransicionProducto(slug)}>
              <span>{nombre}</span>
            </NombreCompartido>
          </Link>
        </h3>
        {resumen ? <p className={estilos.resumen}>{resumen}</p> : null}

        {acceso.tipo === "pedido" ? (
          <ControlesPedido
            slug={slug}
            nombre={nombre}
            presentaciones={acceso.presentaciones}
          />
        ) : (
          <div className={estilos.controles}>
            <a
              href={acceso.href}
              className={estilos.consultar}
              {...(acceso.externo
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              Consultar producto
              <span className="sr-only"> {nombre}</span>
            </a>
          </div>
        )}

        <Link href={enlaceFicha} className={estilos.detalles}>
          Ver detalles
          <span className="sr-only"> de {nombre}</span>
          <svg
            className={estilos.flecha}
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </Link>
      </div>
    </article>
  );
}
