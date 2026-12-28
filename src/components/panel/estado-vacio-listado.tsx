"use client";

import { Button, useListQuery } from "@payloadcms/ui";
import { useId } from "react";

import { hayFiltrosActivos, textosEstadoVacio } from "@/lib/panel/listados";

import estilos from "./estado-vacio-listado.module.css";

type Props = {
  /** En minúsculas, tal como va en una frase: «noticias», «zonas comerciales». */
  plural: string;
  tituloVacio: string;
  ayudaVacia: string;
  /** Texto del botón cuando el módulo se crea desde el panel: «Crear noticia». Sin él no hay botón. */
  textoCrear?: string;
  /** Los pone Payload en las ranuras del listado. */
  hasCreatePermission?: boolean;
  newDocumentURL?: string;
};

/**
 * Listado sin filas (plan 07, F5-T04): reemplaza el mensaje genérico de Payload («No hay resultados. O bien
 * ninguno existe o ninguno coincide…») por uno propio de cada módulo. Distingue «aún no hay nada» (con la ayuda del
 * módulo y, si el usuario puede crear, el botón para crear el primero) de «nada coincide con la búsqueda o los
 * filtros» (con el botón para limpiarlos). Se registra en `admin.components.beforeListTable` con
 * `estadoVacio(...)` (`lib/panel/columnas-listado.ts`); `panel-listados.css` oculta el bloque nativo cuando este
 * existe. No anuncia nada por sí mismo: el contador de los filtros ya avisa «Sin resultados» a lectores de pantalla.
 */
export function EstadoVacioListado({ plural, tituloVacio, ayudaVacia, textoCrear, hasCreatePermission, newDocumentURL }: Props) {
  const { data, query, refineListData } = useListQuery();
  const idTitulo = useId();

  // Mientras no hay datos cargados, o si hay filas, no se muestra nada.
  if (!data || data.docs.length > 0) {
    return null;
  }

  const hayBusqueda = Boolean(query.search?.trim());
  const hayFiltros = hayFiltrosActivos(query.where);
  const textos = textosEstadoVacio({ plural, tituloVacio, ayudaVacia, hayBusqueda, hayFiltros });
  const puedeCrear = textos.modo === "vacio" && Boolean(textoCrear && hasCreatePermission && newDocumentURL);

  return (
    <section className={estilos.vacio} aria-labelledby={idTitulo} data-estado-vacio>
      <h3 id={idTitulo} className={estilos.titulo}>
        {textos.titulo}
      </h3>
      <p className={estilos.descripcion}>{textos.descripcion}</p>
      {textos.modo === "filtrado" ? (
        <button type="button" className={estilos.accion} onClick={() => void refineListData({ search: "", where: {} })}>
          {hayBusqueda && hayFiltros ? "Limpiar búsqueda y filtros" : hayBusqueda ? "Limpiar búsqueda" : "Limpiar filtros"}
        </button>
      ) : null}
      {puedeCrear ? (
        <Button el="link" to={newDocumentURL}>
          {textoCrear}
        </Button>
      ) : null}
    </section>
  );
}
