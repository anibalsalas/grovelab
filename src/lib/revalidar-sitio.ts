/**
 * Refresco de las páginas pregeneradas cuando alguien guarda contenido en el panel (plan 05).
 *
 * Sin imports con alias ni de valor al cargar: los hooks de Payload se importan también desde
 * el CLI (`migrate`, `generate:types`, semillas), que corre fuera de Next. `next/cache` y
 * `next/server` se cargan de forma diferida y la llamada va en `try/catch`: fuera de Next no hay
 * páginas que refrescar y no debe romper nada.
 *
 * Dos pasos:
 *   1. Invalidar solo las páginas que dependen de lo que cambió (`alcanceDeCambio`), al instante.
 *   2. Calentarlas en `after()`: pedirlas una vez, con lo guardado ya confirmado en la base,
 *      para que el visitante encuentre la página lista.
 *
 * Medido en Next 16.4.3 (`next start`): `revalidatePath` con un patrón (`/productos/[slug]`) o con
 * tipo (`"page"`, `"layout"` salvo en la raíz) no invalida estas páginas; solo funciona la
 * dirección concreta sin segundo argumento. Por eso se invalidan direcciones concretas, con los
 * slugs leídos de la base.
 */

/**
 * Etiquetas de los datos guardados con `conCacheSitio`. Van separadas a propósito: el encabezado y
 * el pie están dentro de todas las páginas, así que expirar `ENCABEZADO` equivale a refrescar todo
 * el sitio. Las listas de /pedido (nombres de zonas y cultivos) solo las lee esa página.
 */
export const ETIQUETA_ENCABEZADO = "sitio-encabezado";
export const ETIQUETA_PEDIDO = "sitio-pedido";

type DocConEstado = { _status?: string | null; slug?: string | null } | null | undefined;

/**
 * ¿El cambio afecta a lo que ve el público? Con borradores (`_status`), solo si el documento
 * está publicado ahora o lo estaba antes (guardar un borrador no cambia la web; despublicar sí).
 * Las colecciones sin borradores siempre refrescan.
 */
export function cambioVisible(doc: DocConEstado, anterior: DocConEstado): boolean {
  if (doc?._status === undefined && anterior?._status === undefined) {
    return true;
  }
  return doc?._status === "published" || anterior?._status === "published";
}

export type Operacion = "create" | "update" | "delete";

type ColeccionConDetalle = "productos" | "cultivos" | "noticias";

/** Slugs de las páginas de detalle, ya leídos de la base por quien llama (ver `hooks-revalidar.ts`). */
export type SlugsPorColeccion = Partial<Record<ColeccionConDetalle, readonly string[]>>;

export type Alcance = {
  /** Cambia algo que lleva el encabezado o el pie (están en todas las páginas): se refresca todo. */
  sitioCompleto: boolean;
  /** Direcciones concretas que dependen del cambio. */
  rutas: string[];
  /** Etiquetas de datos guardados con `conCacheSitio` que hay que expirar. */
  etiquetas: string[];
  /** Direcciones concretas que se piden después para dejarlas listas (no todo se calienta). */
  calentar: string[];
};

const SITEMAP = "/sitemap.xml";

const SITIO_COMPLETO: Alcance = {
  sitioCompleto: true,
  rutas: [],
  etiquetas: [ETIQUETA_ENCABEZADO, ETIQUETA_PEDIDO],
  calentar: ["/", "/productos", "/cultivos"],
};

const publicado = (doc: DocConEstado) => doc?._status === "published";

/** `base/<slug>` para cada slug. */
const detalle = (base: string, slugs: readonly string[]): string[] =>
  slugs.map((slug) => `${base}/${encodeURIComponent(slug)}`);

/** Qué listas de slugs necesita `alcanceDeCambio` para cada colección (las lee quien lo llama). */
export function slugsNecesarios(coleccion: string): ColeccionConDetalle[] {
  switch (coleccion) {
    case "productos":
    case "cultivos":
      return ["productos", "cultivos"];
    case "medios":
      return ["productos", "cultivos", "noticias"];
    case "categorias":
    case "plagas":
      return ["productos"];
    case "noticias":
      return ["noticias"];
    default:
      return [];
  }
}

/**
 * Qué refrescar según qué cambió. Una colección desconocida refresca todo el sitio: es más
 * lento pero nunca deja contenido viejo. Devuelve `null` si el cambio no se ve en la web.
 *
 * Reglas que no son obvias:
 * - El encabezado y el pie van dentro de cada página. Solo cambian con Zonas (decide si hay
 *   pedido y el enlace «Zonas»), Textos del sitio, y con un cultivo que se publica o despublica
 *   (decide el enlace «Cultivos»). Editar un cultivo ya publicado solo toca sus páginas.
 * - Subir una imagen nueva no cambia ninguna página hasta que un producto la use (ese guardado
 *   refresca lo suyo). Reemplazarla o borrarla sí.
 * - La ficha de un producto muestra tarjetas de otros productos: por eso cualquier cambio de
 *   producto refresca todas las fichas, no solo la suya.
 */
export function alcanceDeCambio(entrada: {
  coleccion: string;
  operacion: Operacion;
  doc: DocConEstado;
  anterior?: DocConEstado;
  /** Slugs publicados de cada colección de detalle (según `slugsNecesarios`). */
  slugs?: SlugsPorColeccion;
}): Alcance | null {
  const { coleccion, operacion, doc, anterior } = entrada;

  if (operacion !== "delete" && !cambioVisible(doc, anterior)) {
    return null;
  }

  const slug = doc?.slug ?? null;
  // El slug del propio documento va siempre (es nuevo, o cambió de nombre) además de los publicados.
  const lista = (clave: ColeccionConDetalle): string[] => {
    const propios =
      coleccion === clave ? [slug, anterior?.slug] : ([] as (string | null | undefined)[]);
    return [
      ...new Set([
        ...(entrada.slugs?.[clave] ?? []),
        ...propios.filter((valor): valor is string => Boolean(valor)),
      ]),
    ];
  };

  switch (coleccion) {
    case "productos":
      return {
        sitioCompleto: false,
        rutas: [
          "/",
          "/productos",
          ...detalle("/productos", lista("productos")),
          // La lista de cultivos muestra cuántos productos publicados tiene cada uno.
          "/cultivos",
          ...detalle("/cultivos", lista("cultivos")),
          SITEMAP,
        ],
        etiquetas: [],
        calentar: ["/", "/productos", ...(slug ? [`/productos/${slug}`] : [])],
      };

    case "categorias":
    case "plagas":
      return {
        sitioCompleto: false,
        rutas: ["/", "/productos", ...detalle("/productos", lista("productos"))],
        etiquetas: [],
        calentar: ["/", "/productos"],
      };

    case "cultivos": {
      const cambiaExistencia =
        operacion === "create" ||
        operacion === "delete" ||
        publicado(doc) !== publicado(anterior);
      if (cambiaExistencia) {
        return SITIO_COMPLETO;
      }
      return {
        sitioCompleto: false,
        rutas: [
          "/",
          "/cultivos",
          ...detalle("/cultivos", lista("cultivos")),
          "/productos",
          ...detalle("/productos", lista("productos")),
          SITEMAP,
        ],
        // Cambia el nombre en las listas de /pedido; el encabezado no (el cultivo ya existía).
        etiquetas: [ETIQUETA_PEDIDO],
        calentar: ["/", "/cultivos", ...(slug ? [`/cultivos/${slug}`] : [])],
      };
    }

    case "noticias":
      return {
        sitioCompleto: false,
        rutas: ["/", ...detalle("/noticias", lista("noticias")), SITEMAP],
        etiquetas: [],
        calentar: ["/", ...(slug ? [`/noticias/${slug}`] : [])],
      };

    case "medios":
      if (operacion === "create") {
        return null;
      }
      return {
        sitioCompleto: false,
        rutas: [
          "/",
          "/productos",
          ...detalle("/productos", lista("productos")),
          "/cultivos",
          ...detalle("/cultivos", lista("cultivos")),
          ...detalle("/noticias", lista("noticias")),
        ],
        etiquetas: [],
        calentar: ["/", "/productos"],
      };

    // Zonas: deciden si existe el pedido (ficha, encabezado) y el enlace «Zonas».
    // Textos del sitio: los lleva el pie de todas las páginas.
    case "zonas-comerciales":
    case "textos-sitio":
    default:
      return SITIO_COMPLETO;
  }
}

/** Pide cada dirección una vez, de a una, para que la página regenerada quede lista antes del visitante. */
async function calentar(rutas: readonly string[]): Promise<void> {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (!base) {
    return;
  }
  for (const ruta of rutas) {
    try {
      await fetch(`${base}${ruta}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      // Calentar es una mejora: si falla, esa página la regenera la primera visita.
    }
  }
}

async function invalidar(alcance: Alcance): Promise<boolean> {
  try {
    const cache = await import("next/cache");
    if (alcance.sitioCompleto) {
      cache.revalidatePath("/", "layout");
      cache.revalidatePath(SITEMAP);
    } else {
      for (const ruta of alcance.rutas) {
        cache.revalidatePath(ruta);
      }
    }
    for (const etiqueta of alcance.etiquetas) {
      // `expire: 0`: no sirve contenido viejo; quien edita ve su cambio en la siguiente visita.
      cache.revalidateTag(etiqueta, { expire: 0 });
    }
    return true;
  } catch {
    // Fuera de Next (semillas, CLI) o sin contexto de petición: no hay nada que refrescar.
    return false;
  }
}

/**
 * Invalida lo que indica `alcance` y, con la respuesta ya enviada (`after()`), calienta lo que
 * cambió. La invalidación va de inmediato y no dentro de `after()`: allí Next aplica las
 * invalidaciones al terminar toda la tarea, y la petición de calentamiento recibiría todavía
 * la copia vieja (medido, plan 05).
 */
export async function aplicarAlcance(alcance: Alcance): Promise<void> {
  if (!(await invalidar(alcance))) {
    return;
  }
  try {
    const { after } = await import("next/server");
    after(() => calentar(alcance.calentar));
  } catch {
    // Sin contexto de petición no hay `after`: las páginas se regeneran en la primera visita.
  }
}

/** Refresca todo el sitio. Para cambios sin colección (p. ej. el global de textos). */
export async function revalidarSitio(): Promise<void> {
  await aplicarAlcance(SITIO_COMPLETO);
}
