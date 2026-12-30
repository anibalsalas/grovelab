"use client";

import { useId, useState, type FormEvent } from "react";

import { LIMITE_FILAS } from "@/lib/pedido/esquema.ts";
import { abrirCarrito } from "@/lib/pedido/estado-carrito.ts";
import { usePedido } from "@/lib/pedido/usar-pedido.ts";
import { acotarCantidad } from "@/lib/pedido/solicitud-producto.ts";

import estilos from "./pedido-producto.module.css";
import { SelectorCantidad } from "./selector-cantidad";

type AgregarPresentacionProps = {
  slug: string;
  nombre: string;
  /** Ya resueltas en el servidor; sin ninguna cargada llega «A consultar con el asesor». */
  presentaciones: string[];
};

/**
 * Elegir presentación y cantidad y sumarlas a «Mi pedido». Agregar la misma presentación
 * otra vez acumula la cantidad (lo resuelve `agregarFila`); presentaciones distintas
 * del mismo producto quedan en filas separadas.
 */
export function AgregarPresentacion({
  slug,
  nombre,
  presentaciones,
}: AgregarPresentacionProps) {
  const { filas, agregar } = usePedido();
  const idGrupo = useId();
  const idError = useId();

  const [seleccion, setSeleccion] = useState<string | null>(
    presentaciones[0] ?? null,
  );
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [confirmacion, setConfirmacion] = useState<string | null>(null);

  const yaEnPedido =
    seleccion !== null &&
    filas.some((f) => f.slug === slug && f.presentacion === seleccion);
  const sinCupo = filas.length >= LIMITE_FILAS && !yaEnPedido;

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setConfirmacion(null);

    if (seleccion === null) {
      setError("Elige una presentación.");
      return;
    }
    const resultado = agregar({
      slug,
      presentacion: seleccion,
      cantidad: acotarCantidad(cantidad),
    });
    if (resultado === "agregado") {
      setError(null);
      setConfirmacion(
        `Agregaste ${nombre}, ${seleccion} × ${acotarCantidad(cantidad)}.`,
      );
      setCantidad(1);
    } else if (resultado === "lleno") {
      setError(
        `Tu pedido ya tiene ${LIMITE_FILAS} productos. Envíalo o quita alguno.`,
      );
    } else if (resultado === "no-guardado") {
      setError(
        "No pudimos guardar tu pedido en este navegador. Prueba con otra ventana o usa «Pedir información».",
      );
    } else {
      setError("Revisa la presentación y la cantidad.");
    }
  }

  return (
    <form className={estilos.bloque} onSubmit={alEnviar} noValidate>
      <fieldset
        className={estilos.grupo}
        aria-describedby={error ? idError : undefined}
      >
        <legend className={estilos.etiqueta}>Presentación</legend>
        <ul className={estilos.opciones}>
          {presentaciones.map((presentacion) => (
            <li key={presentacion} className={estilos.opcion}>
              <input
                type="radio"
                name={`${idGrupo}-presentacion`}
                value={presentacion}
                checked={seleccion === presentacion}
                onChange={() => {
                  setSeleccion(presentacion);
                  setError(null);
                  setConfirmacion(null);
                }}
                aria-label={presentacion}
              />
              <span className={estilos.opcionTexto} aria-hidden="true">
                {presentacion}
              </span>
            </li>
          ))}
        </ul>
      </fieldset>

      <div>
        <span className={estilos.etiqueta}>
          Cantidad
        </span>
        <SelectorCantidad
          valor={cantidad}
          onCambiar={(nueva) => {
            setCantidad(nueva);
            setError(null);
          }}
          etiqueta={`Cantidad de ${nombre}${seleccion ? `, ${seleccion}` : ""}`}
        />
      </div>

      {sinCupo ? (
        <p className={estilos.aviso}>
          Tu pedido ya tiene {LIMITE_FILAS} productos. Envíalo o quita alguno
          para agregar más.
        </p>
      ) : null}

      <p
        id={idError}
        className={estilos.error}
        role={error ? "alert" : undefined}
        hidden={!error}
      >
        {error}
      </p>

      <button
        type="submit"
        className={`${estilos.boton} ${estilos.botonSecundario}`}
        disabled={sinCupo}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          className={estilos.iconoBolsa}
        >
          <path d="M6 8h12l1 12H5L6 8Z" />
          <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
        </svg>
        Agregar a mi pedido
      </button>

      <p className={estilos.estado} role="status" aria-live="polite">
        {confirmacion ? (
          <>
            {confirmacion}{" "}
            <button
              type="button"
              className={`${estilos.enlace} ${estilos.enlaceBoton}`}
              onClick={abrirCarrito}
            >
              Revisar mi pedido ({filas.length})
            </button>
          </>
        ) : null}
      </p>
    </form>
  );
}
