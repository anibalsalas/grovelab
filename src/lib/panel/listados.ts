/**
 * Lógica pura de los listados del panel que comparten Cultivos, Categorías, Plagas, Noticias, Zonas,
 * Consultas y Medios (plan 07, F5). Sin dependencias de Payload ni de React; se prueba aparte.
 */

/** «1 cultivo encontrado» / «47 cultivos encontrados» / «Sin resultados». */
export function textoEncontrados(cantidad: number, unidad: readonly [string, string]): string {
  if (cantidad === 0) {
    return "Sin resultados";
  }
  return cantidad === 1 ? `1 ${unidad[0]}` : `${cantidad.toLocaleString("es-PE")} ${unidad[1]}`;
}

/**
 * ¿El filtro de Payload tiene alguna condición real? Un `{}` o un `{ and: [] }` (lo que queda al limpiar los
 * filtros) no cuenta. Acepta `unknown` porque el filtro llega del contexto del listado sin garantías de forma.
 */
export function hayFiltrosActivos(where: unknown): boolean {
  if (typeof where !== "object" || where === null || Array.isArray(where)) {
    return false;
  }
  return Object.entries(where).some(([clave, valor]) => {
    if (clave === "and" || clave === "or") {
      return Array.isArray(valor) && valor.some(hayFiltrosActivos);
    }
    return typeof valor === "object" && valor !== null && Object.keys(valor).length > 0;
  });
}

export type OpcionesEstadoVacio = {
  /** En minúsculas, tal como va en una frase: «noticias», «zonas comerciales». */
  plural: string;
  tituloVacio: string;
  ayudaVacia: string;
  hayBusqueda: boolean;
  hayFiltros: boolean;
};

export type TextosEstadoVacio = {
  /** `vacio`: la colección no tiene registros. `filtrado`: los hay, pero ninguno coincide. */
  modo: "vacio" | "filtrado";
  titulo: string;
  descripcion: string;
};

/**
 * Textos del listado sin filas: uno cuando la colección aún no tiene nada (con la ayuda propia de cada módulo)
 * y otro cuando la búsqueda o los filtros no encuentran nada (con la salida: cambiar o limpiar).
 */
export function textosEstadoVacio({ plural, tituloVacio, ayudaVacia, hayBusqueda, hayFiltros }: OpcionesEstadoVacio): TextosEstadoVacio {
  if (hayBusqueda && hayFiltros) {
    return {
      modo: "filtrado",
      titulo: `No encontramos ${plural} con esa búsqueda y esos filtros`,
      descripcion: "Prueba con otras palabras o limpia la búsqueda y los filtros para volver a ver todo.",
    };
  }
  if (hayBusqueda) {
    return {
      modo: "filtrado",
      titulo: `No encontramos ${plural} que coincidan con tu búsqueda`,
      descripcion: "Revisa que esté bien escrita o prueba con otra palabra.",
    };
  }
  if (hayFiltros) {
    return {
      modo: "filtrado",
      titulo: `No hay ${plural} con esos filtros`,
      descripcion: "Cambia los filtros o límpialos para volver a ver todo.",
    };
  }
  return { modo: "vacio", titulo: tituloVacio, descripcion: ayudaVacia };
}

/** Tamaño de un archivo en palabras: «850 KB», «1,4 MB». Un valor ausente o inválido se muestra como «—». */
export function formatoTamano(bytes: unknown): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return "—";
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024).toLocaleString("es-PE")} KB`;
  }
  return `${(bytes / (1024 * 1024)).toLocaleString("es-PE", { maximumFractionDigits: 1 })} MB`;
}

/**
 * Texto de apoyo de una celda: un texto tal cual, o una lista de objetos unida con comas
 * (p. ej. la cobertura de una zona: `[{ lugar: "Lima" }, { lugar: "Ica" }]` → «Lima, Ica»).
 */
export function textoApoyo(valor: unknown, subcampo?: string): string {
  if (typeof valor === "string") {
    return valor.trim();
  }
  if (Array.isArray(valor) && subcampo) {
    return valor
      .map((elemento) => {
        const dato = typeof elemento === "object" && elemento !== null ? (elemento as Record<string, unknown>)[subcampo] : undefined;
        return typeof dato === "string" ? dato.trim() : "";
      })
      .filter(Boolean)
      .join(", ");
  }
  return "";
}

export type TipoMedio = "imagen" | "pdf";

/** Etiqueta del tipo de archivo de un medio a partir de su `mimeType`. */
export function tipoDeMedio(mimeType: unknown): string {
  if (typeof mimeType !== "string") {
    return "—";
  }
  if (mimeType.startsWith("image/")) {
    return "Imagen";
  }
  return mimeType === "application/pdf" ? "PDF" : "Otro";
}

/** Condición de filtro (operador y valor sobre `mimeType`) para cada tipo de medio del selector. */
export function condicionTipoMedio(tipo: TipoMedio): { operador: "like" | "equals"; valor: string } {
  return tipo === "imagen" ? { operador: "like", valor: "image/" } : { operador: "equals", valor: "application/pdf" };
}

/**
 * Id (como texto) de la imagen principal de un campo de relación con Medios del formulario: el primero si es una
 * lista (galería) o el propio valor si es una sola imagen. Llega como número, texto u objeto con `id`.
 */
export function idImagenPrincipal(valor: unknown): string | undefined {
  const candidato: unknown = Array.isArray(valor) ? valor[0] : valor;
  if (typeof candidato === "number" || (typeof candidato === "string" && candidato !== "")) {
    return String(candidato);
  }
  if (typeof candidato === "object" && candidato !== null && "id" in candidato) {
    const id = (candidato as { id: unknown }).id;
    return typeof id === "number" || (typeof id === "string" && id !== "") ? String(id) : undefined;
  }
  return undefined;
}

/** Id numérico de un campo de relación del listado: viene como número (profundidad 0) o como objeto con `id`. */
export function idDeRelacion(valor: unknown): number | undefined {
  if (typeof valor === "number" && Number.isFinite(valor)) {
    return valor;
  }
  if (typeof valor === "object" && valor !== null && "id" in valor) {
    const id = Number((valor as { id: unknown }).id);
    return Number.isFinite(id) ? id : undefined;
  }
  return undefined;
}
