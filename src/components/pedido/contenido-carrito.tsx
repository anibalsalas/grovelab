"use client";

import Link from "next/link";
import { useId, useState, useTransition } from "react";

import {
  enviarPedido,
  type ResultadoEnvio,
} from "@/app/(frontend)/pedido/actions";
import { IconoWhatsApp } from "@/components/producto/icono-whatsapp";
import { ZONA_OTRA } from "@/lib/pedido/esquema.ts";
import { totalUnidades } from "@/lib/pedido/solicitud-producto.ts";
import { textoUnidades } from "@/lib/pedido/texto-unidades.ts";
import { usePedido } from "@/lib/pedido/usar-pedido.ts";

import estilos from "./carrito-lateral.module.css";
import { FormularioEnvio, type OpcionLista } from "./formulario-envio";
import { LineaCarrito } from "./linea-carrito";
import { useProductosPedido } from "./usar-productos-pedido";

type Vista = "lista" | "envio" | "enviado";

type ContenidoCarritoProps = {
  zonas: readonly OpcionLista[];
  cultivos: readonly OpcionLista[];
  /** Con política publicada se piden nombre y teléfono; sin ella, ningún dato personal. */
  conPolitica: boolean;
  /** El carrito está abierto: solo entonces se consulta el servidor. */
  abierto: boolean;
  onCerrar: () => void;
  /** Milisegundos desde que cargó la página (antiabuso del servidor). */
  msDesdeCarga: () => number;
  idTitulo: string;
};

type Enviado = { url: string | null; numero: number | null };

function IconoCerrar() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/**
 * Interior del carrito lateral: lista editable, envío por WhatsApp y estados vacío y enviado.
 * No guarda nada propio del pedido: lee y cambia el carrito global (`usePedido`) y envía con
 * la misma acción del servidor que `/pedido` (`enviarPedido`), que vuelve a validar cada
 * producto y presentación y elige el destino. El carrito NO se vacía al abrir WhatsApp:
 * abrirlo no confirma que la persona haya enviado el mensaje.
 */
export function ContenidoCarrito({
  zonas,
  cultivos,
  conPolitica,
  abierto,
  onCerrar,
  msDesdeCarga,
  idTitulo,
}: ContenidoCarritoProps) {
  const { filas, quitar, cambiarCantidad, vaciar } = usePedido();
  const { productos, avisos, descartarAvisos, retirarNoDisponibles } =
    useProductosPedido({ filas, activo: abierto, quitar });
  const [pendiente, iniciarEnvio] = useTransition();
  const [vista, setVista] = useState<Vista>("lista");
  const [enviado, setEnviado] = useState<Enviado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmandoVaciar, setConfirmandoVaciar] = useState(false);
  const idConfirmar = useId();

  const unidades = totalUnidades(filas);
  // Con zonas publicadas o con política hay datos que pedir antes de enviar.
  const requiereDatos = zonas.length > 0 || conPolitica;

  function alResultado(resultado: ResultadoEnvio) {
    if (resultado.ok) {
      setEnviado({ url: resultado.url, numero: resultado.numero });
      setVista("enviado");
      if (resultado.url) {
        window.location.assign(resultado.url);
      }
      return;
    }
    if (resultado.productosNoDisponibles) {
      retirarNoDisponibles(resultado.productosNoDisponibles);
      setVista("lista");
    }
    setError(resultado.mensaje ?? null);
  }

  function alPulsarEnviar() {
    setError(null);
    if (requiereDatos) {
      setVista("envio");
      return;
    }
    iniciarEnvio(async () => {
      const resultado = await enviarPedido({
        filas,
        zona: ZONA_OTRA,
        ciudad: "",
        cultivo: "",
        hectareas: "",
        sitioWeb: "",
        msDesdeCarga: msDesdeCarga(),
      });
      alResultado(resultado);
    });
  }

  const bloqueAvisos =
    avisos.length > 0 ? (
      <div role="status" className={estilos.avisos}>
        <ul>
          {avisos.map((aviso) => (
            <li key={aviso}>{aviso}</li>
          ))}
        </ul>
        <button type="button" className={estilos.accionTexto} onClick={descartarAvisos}>
          Entendido
        </button>
      </div>
    ) : null;

  const cabecera = (
    <header className={estilos.cabecera}>
      <div>
        <h2 id={idTitulo} className={estilos.titulo}>
          Mi pedido
        </h2>
        <p className={estilos.unidades} role="status" aria-live="polite">
          {textoUnidades(unidades)}
        </p>
      </div>
      <button
        type="button"
        className={estilos.cerrar}
        aria-label="Cerrar mi pedido"
        onClick={onCerrar}
      >
        <IconoCerrar />
      </button>
    </header>
  );

  // ——— Enviado ———
  if (vista === "enviado" && enviado) {
    return (
      <>
        {cabecera}
        <div className={estilos.cuerpo}>
          <div role="status" className={estilos.exito}>
            <h3 className={estilos.exitoTitulo}>
              {enviado.url ? "Abrimos WhatsApp con tu pedido" : "Listo"}
            </h3>
            {enviado.numero !== null ? (
              <p>Tu pedido es el N.º {String(enviado.numero).padStart(4, "0")}.</p>
            ) : null}
            <p className={estilos.nota}>
              Tu pedido sigue aquí hasta que lo vacíes: abrir WhatsApp no confirma
              que hayas enviado el mensaje.
            </p>
            {enviado.url ? (
              <a href={enviado.url} className={estilos.secundario}>
                Abrir WhatsApp otra vez
              </a>
            ) : null}
          </div>
        </div>
        <div className={estilos.pie}>
          <button
            type="button"
            className={estilos.primario}
            onClick={() => setVista("lista")}
          >
            Volver a mi pedido
          </button>
        </div>
      </>
    );
  }

  // ——— Vacío ———
  if (filas.length === 0) {
    return (
      <>
        {cabecera}
        <div className={estilos.cuerpo}>
          {bloqueAvisos}
          <div className={estilos.vacio}>
            <svg
              className={estilos.vacioIcono}
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M6 8h12l1 12H5L6 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            <h3 className={estilos.vacioTitulo}>Tu pedido está vacío</h3>
            <p className={estilos.nota}>
              Elige un producto, indica la presentación y la cantidad, y agrégalo
              al carrito.
            </p>
            <Link
              href="/productos"
              className={estilos.secundario}
              onClick={onCerrar}
            >
              Ver catálogo completo
            </Link>
          </div>
        </div>
        <div className={estilos.pie}>
          <button type="button" className={estilos.primario} onClick={onCerrar}>
            Continuar explorando
          </button>
        </div>
      </>
    );
  }

  // ——— Datos antes de enviar (zona y, con política, nombre y teléfono) ———
  if (vista === "envio") {
    return (
      <>
        {cabecera}
        <div className={estilos.cuerpo}>
          <button
            type="button"
            className={estilos.volver}
            onClick={() => setVista("lista")}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
            Volver a mi pedido
          </button>
          <FormularioEnvio
            variante="panel"
            filas={filas}
            zonas={zonas}
            cultivos={cultivos}
            conPolitica={conPolitica}
            onResultado={alResultado}
          />
        </div>
      </>
    );
  }

  // ——— Lista ———
  return (
    <>
      {cabecera}
      <div className={estilos.cuerpo}>
        {bloqueAvisos}
        <ul className={estilos.lineas} aria-label="Productos de mi pedido">
          {filas.map((fila) => (
            <LineaCarrito
              key={`${fila.slug}|${fila.presentacion}`}
              fila={fila}
              producto={productos?.get(fila.slug) ?? null}
              onCantidad={(cantidad) =>
                cambiarCantidad(fila.slug, fila.presentacion, cantidad)
              }
              onQuitar={() => quitar(fila.slug, fila.presentacion)}
              onNavegar={onCerrar}
            />
          ))}
        </ul>

        {confirmandoVaciar ? (
          <div
            role="group"
            aria-labelledby={idConfirmar}
            className={estilos.confirmar}
          >
            <p id={idConfirmar}>¿Quitar todos los productos del pedido?</p>
            <div className={estilos.confirmarAcciones}>
              <button
                type="button"
                className={estilos.peligro}
                onClick={() => {
                  vaciar();
                  setConfirmandoVaciar(false);
                }}
              >
                Sí, vaciar
              </button>
              <button
                type="button"
                className={estilos.accionTexto}
                onClick={() => setConfirmandoVaciar(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={estilos.accionTexto}
            onClick={() => setConfirmandoVaciar(true)}
          >
            Vaciar pedido
          </button>
        )}
      </div>

      <div className={estilos.pie}>
        <p className={estilos.total}>
          <span>Total solicitado</span>
          <strong>{textoUnidades(unidades)}</strong>
        </p>
        <p className={estilos.nota}>
          Un asesor de Grovelab te confirmará precio y disponibilidad por
          WhatsApp.
        </p>
        <p
          className={estilos.error}
          role={error ? "alert" : undefined}
          hidden={!error}
        >
          {error}
        </p>
        <button
          type="button"
          className={`${estilos.primario} ${estilos.whatsapp}`}
          onClick={alPulsarEnviar}
          disabled={pendiente}
        >
          <IconoWhatsApp />
          {pendiente ? "Preparando tu pedido…" : "Enviar pedido por WhatsApp"}
        </button>
        <button type="button" className={estilos.accionTexto} onClick={onCerrar}>
          Continuar explorando
        </button>
      </div>
    </>
  );
}
