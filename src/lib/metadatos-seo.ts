const SUFIJO_LAYOUT = " — Grovelab"; // lo agrega el template del layout (plan 08, F1-T04)
const LARGO_MIN_TITULO_CON_SUFIJO = 30;
const LARGO_MIN_DESCRIPCION = 120;
const LARGO_MAX_DESCRIPCION = 160;
const LARGO_MIN_RESUMEN_PARA_USAR = 40;

export type TipoFichaSeo = "producto" | "cultivo" | "noticia";

export type DatosFichaSeo = {
  tipo: TipoFichaSeo;
  nombre: string;
  resumen?: string | null;
  /** Solo aplica a `producto`. */
  categoria?: string | null;
  /** Solo aplica a `producto`. */
  cultivosRelacionados?: string[];
};

/**
 * Título con el largo mínimo de 30 caracteres **ya contando el sufijo** que el layout
 * agrega solo (`alternates`/`title.template`, plan 08 F1-T04): nunca repite "Grovelab"
 * aquí para no duplicarlo.
 */
export function tituloSeo(datos: DatosFichaSeo): string {
  switch (datos.tipo) {
    case "producto": {
      let base = datos.categoria ? `${datos.nombre} — ${datos.categoria}` : datos.nombre;
      if (base.length + SUFIJO_LAYOUT.length < LARGO_MIN_TITULO_CON_SUFIJO) {
        base += datos.categoria ? " para el agro" : " para el agro peruano";
      }
      return base;
    }
    case "cultivo":
      return `${datos.nombre} — productos para el agro`;
    case "noticia": {
      if (datos.nombre.length + SUFIJO_LAYOUT.length < LARGO_MIN_TITULO_CON_SUFIJO) {
        return `${datos.nombre} — noticia del agro`;
      }
      return datos.nombre;
    }
  }
}

const RELLENOS_POR_TIPO: Record<TipoFichaSeo, readonly string[]> = {
  producto: [
    " Revisa la ficha técnica en la web de Grovelab.",
    " Arma tu pedido con la presentación que necesitas.",
    " Recíbelo directo por WhatsApp.",
  ],
  cultivo: [
    " Consulta la ficha técnica de cada producto.",
    " Arma tu pedido con la presentación que necesitas.",
    " Recíbelo directo por WhatsApp.",
  ],
  noticia: [
    " Entérate de las novedades de Grovelab para el agro.",
    " Conoce el catálogo de productos en la web.",
    " Arma tu pedido por WhatsApp.",
  ],
};

function fraseBase(datos: DatosFichaSeo): string {
  switch (datos.tipo) {
    case "producto": {
      const categoria = datos.categoria?.trim() || null;
      const cultivos = (datos.cultivosRelacionados ?? []).filter((valor) => valor?.trim());
      // Como máximo 2 cultivos en el texto: un producto puede estar relacionado con
      // decenas, y listarlos todos da una descripción ilegible (comprobado en /productos/pk-65).
      const mostrados = cultivos.slice(0, 2);
      const sobran = cultivos.length > mostrados.length;
      const listaCultivos = mostrados.length
        ? ` para ${mostrados.join(", ")}${sobran ? " y otros cultivos" : ""}`
        : "";
      return `${datos.nombre}, ${categoria ? categoria.toLowerCase() : "producto"} de Grovelab${listaCultivos}.`;
    }
    case "cultivo":
      return `Productos de Grovelab para el cultivo de ${datos.nombre.toLowerCase()}.`;
    case "noticia":
      return `Noticia de Grovelab: ${datos.nombre}.`;
  }
}

function rellenarHastaMinimo(texto: string, rellenos: readonly string[]): string {
  let resultado = texto;
  for (const relleno of rellenos) {
    if (resultado.length >= LARGO_MIN_DESCRIPCION) {
      break;
    }
    resultado += relleno;
  }
  return resultado;
}

function truncar(texto: string, maximo: number): string {
  if (texto.length <= maximo) {
    return texto;
  }
  const corte = texto.slice(0, maximo - 1);
  const ultimoEspacio = corte.lastIndexOf(" ");
  const textoCortado = ultimoEspacio > 0 ? corte.slice(0, ultimoEspacio) : corte;
  return `${textoCortado}…`;
}

/**
 * Descripción de 120 a 160 caracteres. Si hay `resumen` real y da para algo (≥ 40
 * caracteres), se completa a partir de él; si no, se arma solo con datos reales
 * (nombre, categoría, cultivos relacionados). Nunca agrega dosis, registro SENASA
 * ni periodos de carencia (plan 08, F2-T01): esos campos no entran en `DatosFichaSeo`.
 */
export function descripcionSeo(datos: DatosFichaSeo): string {
  const resumen = datos.resumen?.trim();
  const texto =
    resumen && resumen.length >= LARGO_MIN_RESUMEN_PARA_USAR ? resumen : fraseBase(datos);
  const completo = rellenarHastaMinimo(texto, RELLENOS_POR_TIPO[datos.tipo]);
  return truncar(completo, LARGO_MAX_DESCRIPCION);
}
