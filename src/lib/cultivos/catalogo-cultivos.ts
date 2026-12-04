/**
 * Lógica pura del catálogo de /cultivos: filtros, búsqueda, autocompletado y textos de
 * conteo. No toca el DOM ni la red, así que corre igual en el servidor (HTML inicial) y en
 * el navegador (búsqueda en vivo) sin diferencias de hidratación.
 */
import { FILTROS_VACIOS, construirUrlCatalogo, normalizarTexto } from "../catalogo-productos.ts";
import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";

export type CreditoFoto = {
  autor: string;
  licencia: string;
  urlLicencia: string;
  urlPagina: string;
  /** La licencia (CC BY) obliga a mostrar autor y licencia junto a la foto o en una página de créditos. */
  requiereAtribucion: boolean;
};

export type CultivoCatalogo = {
  id: number;
  slug: string;
  nombre: string;
  imagen: ImagenTarjeta | null;
  /** Solo las fotos de terceros llevan crédito; las entregadas por Grovelab no. */
  credito: CreditoFoto | null;
  /** Productos publicados asociados (no es disponibilidad de stock). */
  totalProductos: number;
  /** Marcado «Destacado» en el panel. */
  destacado: boolean;
  /** Enlace `wa.me` con el mensaje del cultivo; `null` si el número no está configurado. */
  enlaceConsulta: string | null;
};

export type FiltroCultivos = "todos" | "con-productos" | "destacados";

export const FILTROS_CULTIVOS: readonly { valor: FiltroCultivos; etiqueta: string }[] = [
  { valor: "todos", etiqueta: "Todos los cultivos" },
  { valor: "con-productos", etiqueta: "Con productos publicados" },
  { valor: "destacados", etiqueta: "Destacados" },
];

/** Cultivos con fotografía propia de Grovelab: abren la sección de destacados, en este orden. */
export const CULTIVOS_PRIORITARIOS: readonly string[] = ["palto", "arandano", "vid"];

export const RUTA_CULTIVOS = "/cultivos";

export function esDestacado(cultivo: Pick<CultivoCatalogo, "slug" | "destacado">): boolean {
  return cultivo.destacado || CULTIVOS_PRIORITARIOS.includes(cultivo.slug);
}

const comparar = (a: CultivoCatalogo, b: CultivoCatalogo) =>
  a.nombre.localeCompare(b.nombre, "es");

export function ordenarAlfabeticamente(cultivos: CultivoCatalogo[]): CultivoCatalogo[] {
  return [...cultivos].sort(comparar);
}

/** Prioritarios primero (en su orden), después los marcados en el panel, alfabéticos. */
export function cultivosDestacados(cultivos: CultivoCatalogo[]): CultivoCatalogo[] {
  const prioritarios = CULTIVOS_PRIORITARIOS.flatMap((slug) =>
    cultivos.filter((cultivo) => cultivo.slug === slug),
  );
  const marcados = ordenarAlfabeticamente(
    cultivos.filter((c) => c.destacado && !CULTIVOS_PRIORITARIOS.includes(c.slug)),
  );
  return [...prioritarios, ...marcados];
}

function cumpleFiltro(cultivo: CultivoCatalogo, filtro: FiltroCultivos): boolean {
  switch (filtro) {
    case "todos":
      return true;
    case "con-productos":
      return cultivo.totalProductos > 0;
    case "destacados":
      return esDestacado(cultivo);
  }
}

/** Todos los términos escritos deben aparecer en el nombre, sin importar tildes ni mayúsculas. */
function coincideBusqueda(cultivo: CultivoCatalogo, q: string): boolean {
  const nombre = normalizarTexto(cultivo.nombre);
  return normalizarTexto(q)
    .split(" ")
    .filter(Boolean)
    .every((termino) => nombre.includes(termino));
}

export function filtrarCultivos(
  cultivos: CultivoCatalogo[],
  q: string,
  filtro: FiltroCultivos,
): CultivoCatalogo[] {
  return ordenarAlfabeticamente(
    cultivos.filter((cultivo) => cumpleFiltro(cultivo, filtro) && coincideBusqueda(cultivo, q)),
  );
}

/** Sugerencias del autocompletado: nombres reales; primero los que empiezan por lo escrito. */
export function sugerirCultivos(
  cultivos: CultivoCatalogo[],
  q: string,
  maximo = 6,
): CultivoCatalogo[] {
  const buscado = normalizarTexto(q);
  if (buscado === "") {
    return [];
  }
  const coincidencias = cultivos.filter((c) => coincideBusqueda(c, q));
  const empiezan = coincidencias.filter((c) => normalizarTexto(c.nombre).startsWith(buscado));
  const resto = coincidencias.filter((c) => !empiezan.includes(c));
  return [...ordenarAlfabeticamente(empiezan), ...ordenarAlfabeticamente(resto)].slice(0, maximo);
}

export function textoProductos(total: number): string {
  if (total === 0) {
    return "Sin productos publicados";
  }
  return total === 1 ? "1 producto publicado" : `${total} productos publicados`;
}

export function textoResultados(total: number): string {
  if (total === 0) {
    return "No hay cultivos que coincidan";
  }
  return total === 1 ? "1 cultivo" : `${total} cultivos`;
}

/** Lleva a /productos con el filtro de cultivo ya aplicado (mismos parámetros que el catálogo). */
export function urlProductosDeCultivo(slug: string): string {
  return construirUrlCatalogo({ ...FILTROS_VACIOS, cultivo: slug });
}

/** Mensaje de WhatsApp para un cultivo; es una consulta, no una recomendación técnica. */
export function mensajeConsultaCultivo(nombre: string): string {
  return `Hola, necesito asesoría para mi cultivo de ${nombre.toLowerCase()}. ¿Pueden orientarme?`;
}

export const MENSAJE_CONSULTA_GENERAL =
  "Hola, necesito una solución para mi cultivo. ¿Pueden orientarme?";
