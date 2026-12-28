import type { CustomComponent, DefaultCellComponentProps, DefaultServerCellComponentProps, PayloadComponent, UIField } from "payload";

/**
 * Constructores de configuración para los listados del panel (plan 07, F5): las columnas «solo del
 * listado» (campos `ui`, no guardan datos) y los componentes con propiedades. Va con extensión `.ts` en los
 * imports que lo usan porque lo carga el CLI de Payload (como el resto de `collections/`).
 */

const CAMPO_VACIO = "/components/panel/campo-vacio#CampoVacio";

/**
 * Payload tipa las propiedades de una celda como las suyas (`rowData`, `cellData`…), pero también acepta
 * propiedades propias en `clientProps`, que llegan fusionadas a la celda. El ajuste de tipo está solo aquí.
 */
type Celda = PayloadComponent<DefaultServerCellComponentProps, DefaultCellComponentProps>;
const comoCelda = (componente: { path: string; clientProps: Record<string, unknown> }): Celda => componente as unknown as Celda;

/** Columna «Estado» (publicado, borrador, con cambios) para colecciones con borradores. */
export function columnaEstado(): UIField {
  return {
    name: "estado",
    type: "ui",
    label: "Estado",
    admin: { components: { Field: CAMPO_VACIO, Cell: "/components/panel/celda-estado#CeldaEstado" } },
  };
}

type OpcionesAcciones = {
  coleccion: string;
  /** Campo con el nombre que se usa en los nombres accesibles de los botones («nombre» o «titulo»). */
  campoNombre: string;
  /** Dirección pública con `{slug}` donde va el slug, p. ej. `/cultivos/{slug}`. Sin ella no hay botón «Ver en el sitio». */
  rutaPublica?: string;
  /** Texto del botón de edición cuando no es el ícono de lápiz (p. ej. «Ver detalle»). */
  textoEditar?: string;
  /** Campo con la dirección de un archivo (Medios): agrega el botón «Abrir el archivo». */
  campoUrl?: string;
};

/** Columna «Acciones»: ver en el sitio (solo si hay versión publicada) y editar. */
export function columnaAcciones(opciones: OpcionesAcciones): UIField {
  return {
    name: "acciones",
    type: "ui",
    label: "Acciones",
    admin: {
      components: {
        Field: CAMPO_VACIO,
        Cell: comoCelda({ path: "/components/panel/celda-acciones-coleccion#CeldaAccionesColeccion", clientProps: opciones }),
      },
    },
  };
}

type OpcionesTitulo = {
  coleccion: string;
  /** Campo cuyo texto va como línea de apoyo bajo el título. */
  campoApoyo?: string;
  /** Si el apoyo es una lista de objetos, el subcampo que se une con comas. */
  subcampoApoyo?: string;
  /** Campo de relación con Medios cuya foto va como miniatura. */
  campoImagen?: string;
  /** Campo del que se toma el título si el propio campo está vacío (p. ej. `filename` si no hay texto alternativo). */
  campoAlternativo?: string;
};

/** `Cell` del campo de título: miniatura opcional, título que enlaza a la edición y línea de apoyo. */
export function celdaTitulo(opciones: OpcionesTitulo): Celda {
  return comoCelda({ path: "/components/panel/celda-titulo#CeldaTitulo", clientProps: opciones });
}

/** `Cell` de una casilla: insignia con texto cuando está marcada (y, si se pide, otro texto cuando no). */
export function celdaInsignia(textoSi: string, textoNo?: string): Celda {
  return comoCelda({ path: "/components/panel/celda-insignia#CeldaInsignia", clientProps: { textoSi, ...(textoNo ? { textoNo } : {}) } });
}

/** `Cell` de una fecha: «17 dic. 2026». Con `campo`, lee ese campo de la fila en vez del propio (p. ej. `createdAt`). */
export function celdaFecha(campo?: string): Celda {
  return comoCelda({ path: "/components/panel/celda-fecha#CeldaFecha", clientProps: campo ? { campo } : {} });
}

/** `Cell` de un texto largo recortado a una línea; `vacio` es lo que se muestra si no hay texto. */
export function celdaTextoCorto(vacio: string, campo?: string): Celda {
  return comoCelda({ path: "/components/panel/celda-texto-corto#CeldaTextoCorto", clientProps: { vacio, ...(campo ? { campo } : {}) } });
}

type OpcionesFiltros = {
  /** `[singular, plural]` para el contador: «cultivo encontrado», «cultivos encontrados». */
  unidad: [string, string];
  estado?: boolean;
  /** Rango de fechas sobre este campo (en días de Lima). */
  fecha?: { campo: string; etiqueta: string };
  tipoMedio?: boolean;
};

type OpcionesEstadoVacio = {
  /** En minúsculas, tal como va en una frase: «noticias», «zonas comerciales». */
  plural: string;
  /** Cuando el módulo aún no tiene registros: «Aún no hay noticias». */
  tituloVacio: string;
  /** Qué es el módulo o cómo se llenan sus registros (una o dos frases). */
  ayudaVacia: string;
  /** Texto del botón «Crear …». Se omite en los módulos que no se crean desde el panel (Pedidos, Consultas). */
  textoCrear?: string;
};

/** Texto propio cuando el listado no tiene filas (F5-T04); `panel-listados.css` oculta el mensaje nativo. */
export function estadoVacio(opciones: OpcionesEstadoVacio): CustomComponent {
  return { path: "/components/panel/estado-vacio-listado#EstadoVacioListado", clientProps: opciones } as unknown as CustomComponent;
}

/** Bloque de filtros en línea (estado, fechas, tipo de archivo) y contador sobre la tabla. */
export function filtrosSimples(opciones: OpcionesFiltros): CustomComponent {
  return { path: "/components/panel/filtros-simples-cliente#FiltrosSimplesCliente", clientProps: opciones } as unknown as CustomComponent;
}
