"use client";

import { useConfig } from "@payloadcms/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { fechaCorta } from "@/lib/panel/contar-seguro";
import { numeroPedido, OPCIONES_ESTADO_PEDIDO, totalUnidades, urlDetallePedido } from "@/lib/panel/pedidos";
import { fijarSeleccion } from "@/lib/panel/seleccion-detalle";

import { InsigniaEstadoPedido } from "./insignia-estado-pedido";
import estilos from "./panel-detalle-pedido.module.css";
import { useSeleccionDetalle } from "./usar-seleccion-detalle";

type Referencia = { nombre?: string | null } | number | string | null | undefined;

type Pedido = {
  id: number | string;
  estado?: string;
  createdAt?: string;
  nombre?: string | null;
  telefono?: string | null;
  ciudad?: string | null;
  hectareas?: number | null;
  destino?: string | null;
  notaInterna?: string | null;
  zona?: Referencia;
  cultivo?: Referencia;
  items?: { nombreProducto?: string | null; presentacion?: string | null; cantidad?: number | null }[] | null;
};

type Carga = { id: string; pedido: Pedido } | { id: string; error: true };

const nombreDe = (valor: Referencia): string =>
  typeof valor === "object" && valor !== null && typeof valor.nombre === "string" && valor.nombre ? valor.nombre : "—";

const texto = (valor: unknown): string => (typeof valor === "string" && valor.trim() ? valor.trim() : "—");

/**
 * Panel «Detalle de solicitud» a la derecha del listado de Pedidos (patrón del mockup). Se abre con «Ver
 * detalle», pide el pedido por la API REST con la sesión de quien mira (los permisos los aplica el servidor) y
 * permite cambiar el estado y la nota interna sin salir del listado. No muestra nada que el rol no pueda leer.
 * Se registra en `admin.components.beforeListTable` de Pedidos.
 */
export function PanelDetallePedido() {
  const { id, disparador } = useSeleccionDetalle();
  const { config } = useConfig();
  const router = useRouter();
  const [carga, setCarga] = useState<Carga | null>(null);
  const [edicion, setEdicion] = useState<{ id: string; estado: string; nota: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ id: string; texto: string; error: boolean } | null>(null);
  const encabezado = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!id) {
      return;
    }
    const control = new AbortController();
    fetch(urlDetallePedido(id), { signal: control.signal, credentials: "same-origin" })
      .then((respuesta) => (respuesta.ok ? (respuesta.json() as Promise<Pedido>) : Promise.reject(new Error("respuesta"))))
      .then((pedido) => setCarga({ id, pedido }))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setCarga({ id, error: true });
        }
      });
    return () => control.abort();
  }, [id]);

  // Al abrir, el foco pasa al título del panel; al cerrar vuelve al botón que lo abrió.
  useEffect(() => {
    if (!id) {
      return;
    }
    encabezado.current?.focus();
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        fijarSeleccion(null);
        disparador?.focus();
      }
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [id, disparador]);

  if (!id) {
    return null;
  }

  const admin = config.routes.admin;
  const cargada = carga?.id === id ? carga : null;
  const pedido = cargada && "pedido" in cargada ? cargada.pedido : null;
  const fallo = cargada !== null && "error" in cargada;
  const valorEstado = edicion?.id === id ? edicion.estado : (pedido?.estado ?? "nuevo");
  const valorNota = edicion?.id === id ? edicion.nota : (pedido?.notaInterna ?? "");
  const mensaje = aviso?.id === id ? aviso : null;

  const cerrar = () => {
    fijarSeleccion(null);
    disparador?.focus();
  };

  const guardar = async () => {
    if (guardando || !pedido) {
      return;
    }
    setGuardando(true);
    setAviso(null);
    try {
      const respuesta = await fetch(`/api/pedidos/${encodeURIComponent(id)}?depth=0`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: valorEstado, notaInterna: valorNota }),
      });
      if (!respuesta.ok) {
        throw new Error("respuesta");
      }
      setCarga({ id, pedido: { ...pedido, estado: valorEstado, notaInterna: valorNota } });
      setEdicion(null);
      setAviso({ id, texto: "Seguimiento guardado.", error: false });
      router.refresh();
    } catch {
      setAviso({ id, texto: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.", error: true });
    } finally {
      setGuardando(false);
    }
  };

  const items = pedido?.items ?? [];
  const sinCambios = pedido !== null && valorEstado === (pedido.estado ?? "nuevo") && valorNota === (pedido.notaInterna ?? "");

  return (
    <aside
      id="panel-detalle-pedido"
      data-panel-detalle
      className={estilos.panel}
      role="complementary"
      aria-labelledby="panel-detalle-titulo"
    >
      <div className={estilos.cabecera}>
        <p className={estilos.rotulo}>Detalle de solicitud</p>
        <button type="button" className={estilos.cerrar} onClick={cerrar} aria-label="Cerrar el detalle de la solicitud">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <h2 id="panel-detalle-titulo" ref={encabezado} tabIndex={-1} className={estilos.numero}>
        Pedido {numeroPedido(id)}
      </h2>

      {fallo ? (
        <p className={estilos.error} role="alert">
          No se pudo cargar la solicitud. Puede que ya no exista o que no tengas permiso para verla.
        </p>
      ) : !pedido ? (
        <p className={estilos.cargando} role="status">
          Cargando la solicitud…
        </p>
      ) : (
        <>
          <InsigniaEstadoPedido estado={pedido.estado} />
          <dl className={estilos.datos}>
            <div>
              <dt>Fecha de solicitud</dt>
              <dd>{fechaCorta(pedido.createdAt)}</dd>
            </div>
            <div>
              <dt>Unidades solicitadas</dt>
              <dd>{totalUnidades(items).toLocaleString("es-PE")}</dd>
            </div>
          </dl>

          <section aria-labelledby="panel-cliente" className={estilos.seccion}>
            <h3 id="panel-cliente" className={estilos.subtitulo}>
              Cliente
            </h3>
            {pedido.nombre ? (
              <p className={estilos.cliente}>{pedido.nombre}</p>
            ) : (
              <p className={estilos.sinDatos}>Sin datos personales</p>
            )}
            <dl className={estilos.lista}>
              <div>
                <dt>Teléfono</dt>
                <dd>{texto(pedido.telefono)}</dd>
              </div>
              <div>
                <dt>Ciudad</dt>
                <dd>{texto(pedido.ciudad)}</dd>
              </div>
              <div>
                <dt>Zona</dt>
                <dd>{nombreDe(pedido.zona)}</dd>
              </div>
              <div>
                <dt>Cultivo</dt>
                <dd>
                  {nombreDe(pedido.cultivo)}
                  {typeof pedido.hectareas === "number" ? ` · ${pedido.hectareas.toLocaleString("es-PE")} ha` : ""}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="panel-productos" className={estilos.seccion}>
            <h3 id="panel-productos" className={estilos.subtitulo}>
              Productos solicitados
            </h3>
            {items.length === 0 ? (
              <p className={estilos.sinDatos}>Este pedido no tiene productos.</p>
            ) : (
              <table className={estilos.tabla}>
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col" className={estilos.derecha}>
                      Cantidad
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, indice) => (
                    <tr key={indice}>
                      <td>
                        {texto(item.nombreProducto)}
                        <span className={estilos.presentacion}>{texto(item.presentacion)}</span>
                      </td>
                      <td className={estilos.derecha}>{typeof item.cantidad === "number" ? item.cantidad : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section aria-labelledby="panel-seguimiento" className={estilos.seccion}>
            <h3 id="panel-seguimiento" className={estilos.subtitulo}>
              Seguimiento
            </h3>
            <label htmlFor="panel-estado" className={estilos.etiqueta}>
              Estado
            </label>
            <select
              id="panel-estado"
              className={estilos.campo}
              value={valorEstado}
              onChange={(evento) => setEdicion({ id, estado: evento.target.value, nota: valorNota })}
            >
              {OPCIONES_ESTADO_PEDIDO.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.texto}
                </option>
              ))}
            </select>
            <label htmlFor="panel-nota" className={estilos.etiqueta}>
              Nota interna
            </label>
            <textarea
              id="panel-nota"
              className={estilos.campo}
              rows={3}
              value={valorNota}
              onChange={(evento) => setEdicion({ id, estado: valorEstado, nota: evento.target.value })}
            />
            <p className={estilos.ayuda}>Solo la ve el equipo. No se muestra en la web.</p>
            <button type="button" className={estilos.principal} onClick={guardar} disabled={guardando || sinCambios}>
              {guardando ? "Guardando…" : "Guardar seguimiento"}
            </button>
            <p className={mensaje?.error ? estilos.error : estilos.exito} role="status" aria-live="polite">
              {mensaje?.texto ?? ""}
            </p>
          </section>

          <Link href={`${admin}/collections/pedidos/${id}`} className={estilos.secundario} prefetch={false}>
            Abrir la solicitud completa
          </Link>
        </>
      )}
    </aside>
  );
}
