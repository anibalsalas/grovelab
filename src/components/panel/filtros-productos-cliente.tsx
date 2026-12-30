"use client";

import { useListQuery } from "@payloadcms/ui";
import { useId } from "react";

import { conFiltro, valorDeFiltro } from "@/lib/panel/filtros-where";

import estilos from "./filtros-listado.module.css";

type Props = {
  categorias: { id: string; nombre: string }[];
};

/** Selectores de categoría y estado que escriben en el filtro nativo del listado. */
export function FiltrosProductosCliente({ categorias }: Props) {
  const { query, handleWhereChange } = useListQuery();
  const idBase = useId();
  const categoria = valorDeFiltro(query.where, "categoria");
  const estado = valorDeFiltro(query.where, "_status");

  const cambiar = (campo: string, valor: string) => {
    void handleWhereChange?.(conFiltro(query.where, campo, valor));
  };

  return (
    <div className={estilos.filtros} role="group" aria-label="Filtros del listado">
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-categoria`} className={estilos.etiqueta}>
          Categoría
        </label>
        <select
          id={`${idBase}-categoria`}
          className={estilos.select}
          value={categoria}
          onChange={(evento) => cambiar("categoria", evento.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((opcion) => (
            <option key={opcion.id} value={opcion.id}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className={estilos.campo}>
        <label htmlFor={`${idBase}-estado`} className={estilos.etiqueta}>
          Estado
        </label>
        <select
          id={`${idBase}-estado`}
          className={estilos.select}
          value={estado}
          onChange={(evento) => cambiar("_status", evento.target.value)}
        >
          <option value="">Todos los estados</option>
          <option value="published">Publicado</option>
          <option value="draft">Borrador</option>
        </select>
      </div>
      {categoria || estado ? (
        <button type="button" className={estilos.limpiar} onClick={() => void handleWhereChange?.({})}>
          Limpiar filtros
        </button>
      ) : null}
    </div>
  );
}
