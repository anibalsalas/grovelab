"use client";

import { useListQuery } from "@payloadcms/ui";
import { useId } from "react";

import { diaLimaAIso, isoADiaLima } from "@/lib/panel/fechas-lima";
import { conCondicion, conFiltro, valorDeCondicion, valorDeFiltro } from "@/lib/panel/filtros-where";
import { OPCIONES_ESTADO_PEDIDO, textoSolicitudes } from "@/lib/panel/pedidos";

import estilos from "./filtros-listado.module.css";

type Props = {
  zonas: { id: string; nombre: string }[];
};

/** Estado, zona y rango de fechas (en días de Lima) que escriben en el filtro nativo del listado. */
export function FiltrosPedidosCliente({ zonas }: Props) {
  const { query, data, handleWhereChange, handleSortChange } = useListQuery();
  const idBase = useId();
  const estado = valorDeFiltro(query.where, "estado");
  const zona = valorDeFiltro(query.where, "zona");
  const desde = isoADiaLima(valorDeCondicion(query.where, "createdAt", "greater_than_equal"));
  const hasta = isoADiaLima(valorDeCondicion(query.where, "createdAt", "less_than_equal"));
  const hayFiltros = Boolean(estado || zona || desde || hasta);

  const aplicar = (donde: ReturnType<typeof conFiltro>) => {
    void handleWhereChange?.(donde);
  };

  return (
    <div className={estilos.filtros} role="group" aria-label="Filtros del listado">
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-estado`} className={estilos.etiqueta}>
          Estado
        </label>
        <select
          id={`${idBase}-estado`}
          className={estilos.select}
          value={estado}
          onChange={(evento) => aplicar(conFiltro(query.where, "estado", evento.target.value))}
        >
          <option value="">Todos los estados</option>
          {OPCIONES_ESTADO_PEDIDO.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>
              {opcion.texto}
            </option>
          ))}
        </select>
      </div>
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-zona`} className={estilos.etiqueta}>
          Zona
        </label>
        <select
          id={`${idBase}-zona`}
          className={estilos.select}
          value={zona}
          onChange={(evento) => aplicar(conFiltro(query.where, "zona", evento.target.value))}
        >
          <option value="">Todas las zonas</option>
          {zonas.map((opcion) => (
            <option key={opcion.id} value={opcion.id}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-desde`} className={estilos.etiqueta}>
          Solicitado desde
        </label>
        <input
          id={`${idBase}-desde`}
          type="date"
          className={estilos.select}
          value={desde}
          max={hasta || undefined}
          onChange={(evento) =>
            aplicar(conCondicion(query.where, "createdAt", "greater_than_equal", diaLimaAIso(evento.target.value, "inicio") ?? ""))
          }
        />
      </div>
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-hasta`} className={estilos.etiqueta}>
          Solicitado hasta
        </label>
        <input
          id={`${idBase}-hasta`}
          type="date"
          className={estilos.select}
          value={hasta}
          min={desde || undefined}
          onChange={(evento) =>
            aplicar(conCondicion(query.where, "createdAt", "less_than_equal", diaLimaAIso(evento.target.value, "fin") ?? ""))
          }
        />
      </div>
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-orden`} className={estilos.etiqueta}>
          Ordenar por
        </label>
        <select
          id={`${idBase}-orden`}
          className={estilos.select}
          value={typeof query.sort === "string" ? query.sort : "-createdAt"}
          onChange={(evento) => void handleSortChange?.(evento.target.value)}
        >
          <option value="-createdAt">Fecha (más reciente)</option>
          <option value="createdAt">Fecha (más antigua)</option>
          <option value="estado">Estado</option>
        </select>
      </div>
      {hayFiltros ? (
        <button type="button" className={estilos.limpiar} onClick={() => aplicar({})}>
          Limpiar filtros
        </button>
      ) : null}
      <p className={estilos.contador} aria-live="polite">
        {textoSolicitudes(data?.totalDocs ?? 0)}
      </p>
    </div>
  );
}
