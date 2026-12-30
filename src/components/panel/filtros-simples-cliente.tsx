"use client";

import { useListQuery } from "@payloadcms/ui";
import { useId } from "react";

import { diaLimaAIso, isoADiaLima } from "@/lib/panel/fechas-lima";
import { conCondicion, valorDeCondicion, valorDeFiltro } from "@/lib/panel/filtros-where";
import { condicionTipoMedio, textoEncontrados, type TipoMedio } from "@/lib/panel/listados";

import estilos from "./filtros-listado.module.css";

type Props = {
  unidad: [string, string];
  estado?: boolean;
  fecha?: { campo: string; etiqueta: string };
  tipoMedio?: boolean;
};

/**
 * Filtros en línea de los listados sencillos (Cultivos, Categorías, Plagas, Noticias, Zonas, Consultas y
 * Medios): estado de publicación, rango de fechas en días de Lima y tipo de archivo, más el contador de
 * resultados. Escriben en el filtro nativo del listado con el mismo formato del constructor de Payload.
 * Se registra con `filtrosSimples(...)` (`lib/panel/columnas-listado.ts`).
 */
export function FiltrosSimplesCliente({ unidad, estado, fecha, tipoMedio }: Props) {
  const { query, data, handleWhereChange } = useListQuery();
  const idBase = useId();
  const valorEstado = valorDeFiltro(query.where, "_status");
  const desde = fecha ? isoADiaLima(valorDeCondicion(query.where, fecha.campo, "greater_than_equal")) : "";
  const hasta = fecha ? isoADiaLima(valorDeCondicion(query.where, fecha.campo, "less_than_equal")) : "";
  const tipo: TipoMedio | "" = valorDeCondicion(query.where, "mimeType", "like")
    ? "imagen"
    : valorDeCondicion(query.where, "mimeType", "equals")
      ? "pdf"
      : "";
  const hayFiltros = Boolean(valorEstado || desde || hasta || tipo);

  const aplicar = (donde: ReturnType<typeof conCondicion>) => {
    void handleWhereChange?.(donde);
  };

  const cambiarTipo = (nuevo: string) => {
    let donde = conCondicion(query.where, "mimeType", "like", "");
    donde = conCondicion(donde, "mimeType", "equals", "");
    if (nuevo === "imagen" || nuevo === "pdf") {
      const condicion = condicionTipoMedio(nuevo);
      donde = conCondicion(donde, "mimeType", condicion.operador, condicion.valor);
    }
    aplicar(donde);
  };

  return (
    <div className={estilos.filtros} role="group" aria-label="Filtros del listado">
      {estado ? (
        <div className={estilos.campo}>
          <label htmlFor={`${idBase}-estado`} className={estilos.etiqueta}>
            Estado
          </label>
          <select
            id={`${idBase}-estado`}
            className={estilos.select}
            value={valorEstado}
            onChange={(evento) => aplicar(conCondicion(query.where, "_status", "equals", evento.target.value))}
          >
            <option value="">Todos los estados</option>
            <option value="published">Publicado</option>
            <option value="draft">Borrador</option>
          </select>
        </div>
      ) : null}
      {tipoMedio ? (
        <div className={estilos.campo}>
          <label htmlFor={`${idBase}-tipo`} className={estilos.etiqueta}>
            Tipo de archivo
          </label>
          <select id={`${idBase}-tipo`} className={estilos.select} value={tipo} onChange={(evento) => cambiarTipo(evento.target.value)}>
            <option value="">Todos los archivos</option>
            <option value="imagen">Imágenes</option>
            <option value="pdf">PDF</option>
          </select>
        </div>
      ) : null}
      {fecha ? (
        <>
          <div className={estilos.campo}>
            <label htmlFor={`${idBase}-desde`} className={estilos.etiqueta}>
              {fecha.etiqueta} desde
            </label>
            <input
              id={`${idBase}-desde`}
              type="date"
              className={estilos.select}
              value={desde}
              max={hasta || undefined}
              onChange={(evento) =>
                aplicar(conCondicion(query.where, fecha.campo, "greater_than_equal", diaLimaAIso(evento.target.value, "inicio") ?? ""))
              }
            />
          </div>
          <div className={estilos.campo}>
            <label htmlFor={`${idBase}-hasta`} className={estilos.etiqueta}>
              {fecha.etiqueta} hasta
            </label>
            <input
              id={`${idBase}-hasta`}
              type="date"
              className={estilos.select}
              value={hasta}
              min={desde || undefined}
              onChange={(evento) =>
                aplicar(conCondicion(query.where, fecha.campo, "less_than_equal", diaLimaAIso(evento.target.value, "fin") ?? ""))
              }
            />
          </div>
        </>
      ) : null}
      {hayFiltros ? (
        <button type="button" className={estilos.limpiar} onClick={() => aplicar({})}>
          Limpiar filtros
        </button>
      ) : null}
      <p className={estilos.contador} aria-live="polite">
        {textoEncontrados(data?.totalDocs ?? 0, unidad)}
      </p>
    </div>
  );
}
