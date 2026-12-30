/**
 * Ordena el contenido de «Nosotros» que llega del panel (lead + bloques título/texto)
 * en las piezas que usa la página. No inventa nada: solo clasifica y extrae datos que
 * ya están escritos en los textos de Grovelab (año de fundación, fundador, etapas).
 *
 * Si el texto del panel cambia y una pieza deja de reconocerse, su párrafo no se pierde:
 * vuelve al relato de la historia. Los bloques que no se reconocen van a `otros`.
 */

export type BloqueTexto = { titulo: string; cuerpo: string };

export type EtapaTrayectoria = {
  clave: "fundacion" | "evolucion" | "presente" | "futuro";
  /** Rótulo corto del hito: el año solo si el texto lo dice; si no, un rótulo sin fecha. */
  marca: string;
  titulo: string;
  texto: string;
};

export type HistoriaNosotros = {
  titulo: string;
  anioFundacion: number | null;
  fundador: string | null;
  /** Primer párrafo: el origen de la empresa. */
  apertura: string | null;
  /** Párrafos que no son etapas ni cierre. */
  relato: string[];
  etapas: EtapaTrayectoria[];
  /** Frase de cierre («Porque en GROVELAB creemos…»), si existe. */
  cita: string | null;
};

export type ContenidoNosotros = {
  historia: HistoriaNosotros | null;
  /** Misión, visión y, si algún día se cargan en el panel, propósito y valores. */
  principios: (BloqueTexto & { clave: ClavePrincipio })[];
  compromiso: BloqueTexto | null;
  otros: BloqueTexto[];
};

export type ClavePrincipio = "proposito" | "mision" | "vision" | "valores";

type BloquePanel = {
  titulo?: string | null;
  cuerpo?: string | null;
};

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function separarParrafos(cuerpo: string): string[] {
  return cuerpo
    .split(/\n\s*\n/)
    .map((parrafo) => parrafo.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

const PATRON_ANIO = /\b(?:fundad[ao]|naci[oó]|cread[ao])\b[^.]*?\b((?:19|20)\d{2})\b/i;
const PATRON_FUNDADOR =
  /\bpor (?:el|la) ((?:Ing\.|Ingenier[oa]|Dr\.|Dra\.|Lic\.)\s*\p{Lu}[\p{L}]+(?:\s+\p{Lu}[\p{L}]+)*)/u;

export function extraerAnioFundacion(texto: string): number | null {
  const coincidencia = PATRON_ANIO.exec(texto);
  return coincidencia?.[1] ? Number(coincidencia[1]) : null;
}

export function extraerFundador(texto: string): string | null {
  return PATRON_FUNDADOR.exec(texto)?.[1] ?? null;
}

/** Etapas que el propio texto describe, reconocidas por cómo empieza el párrafo. */
const ETAPAS_EN_TEXTO: {
  clave: Exclude<EtapaTrayectoria["clave"], "fundacion">;
  patron: RegExp;
  marca: string;
  titulo: string;
}[] = [
  { clave: "evolucion", patron: /^a lo largo de los anos/, marca: "Con los años", titulo: "Evolución" },
  { clave: "presente", patron: /^hoy\b/, marca: "Hoy", titulo: "Presente" },
  { clave: "futuro", patron: /^miramos hacia el futuro/, marca: "Mañana", titulo: "Hacia adelante" },
];

const PATRON_CITA = /^porque\b/;

export function componerHistoria(titulo: string, cuerpo: string): HistoriaNosotros {
  const parrafos = separarParrafos(cuerpo);
  const textoCompleto = parrafos.join(" ");
  const anioFundacion = extraerAnioFundacion(textoCompleto);
  const fundador = extraerFundador(textoCompleto);

  const [primero, ...resto] = parrafos;
  const apertura = primero ?? null;
  const relato: string[] = [];
  const etapasEncontradas: EtapaTrayectoria[] = [];
  let cita: string | null = null;

  for (const parrafo of resto) {
    const inicio = normalizar(parrafo);
    const etapa = ETAPAS_EN_TEXTO.find((candidata) => candidata.patron.test(inicio));
    if (etapa && !etapasEncontradas.some((e) => e.clave === etapa.clave)) {
      etapasEncontradas.push({
        clave: etapa.clave,
        marca: etapa.marca,
        titulo: etapa.titulo,
        texto: parrafo,
      });
    } else if (!cita && PATRON_CITA.test(inicio)) {
      cita = parrafo;
    } else {
      relato.push(parrafo);
    }
  }

  const etapas: EtapaTrayectoria[] = [];
  if (anioFundacion) {
    etapas.push({
      clave: "fundacion",
      marca: String(anioFundacion),
      titulo: "Fundación",
      // Solo reformula lo que dice el primer párrafo (año y fundador), sin agregar datos.
      texto: fundador ? `Fundada por el ${fundador}.` : `Fundada en ${anioFundacion}.`,
    });
  }
  etapas.push(...etapasEncontradas);

  return { titulo, anioFundacion, fundador, apertura, relato, etapas, cita };
}

function clasificar(titulo: string): ClavePrincipio | "historia" | "compromiso" | null {
  const t = normalizar(titulo);
  if (t.includes("historia")) return "historia";
  if (t.includes("compromiso")) return "compromiso";
  if (t.includes("mision")) return "mision";
  if (t.includes("vision")) return "vision";
  if (t.includes("valores")) return "valores";
  if (t.includes("proposito")) return "proposito";
  return null;
}

const ORDEN_PRINCIPIOS: ClavePrincipio[] = ["proposito", "mision", "vision", "valores"];

export function componerContenidoNosotros(
  bloques: readonly BloquePanel[] | null | undefined,
): ContenidoNosotros {
  const contenido: ContenidoNosotros = {
    historia: null,
    principios: [],
    compromiso: null,
    otros: [],
  };

  for (const bloque of bloques ?? []) {
    const titulo = bloque.titulo?.trim();
    const cuerpo = bloque.cuerpo?.trim();
    if (!titulo || !cuerpo) continue;

    const clave = clasificar(titulo);
    if (clave === "historia" && !contenido.historia) {
      contenido.historia = componerHistoria(titulo, cuerpo);
    } else if (clave === "compromiso" && !contenido.compromiso) {
      contenido.compromiso = { titulo, cuerpo };
    } else if (
      clave &&
      clave !== "historia" &&
      clave !== "compromiso" &&
      !contenido.principios.some((p) => p.clave === clave)
    ) {
      contenido.principios.push({ clave, titulo, cuerpo });
    } else {
      contenido.otros.push({ titulo, cuerpo });
    }
  }

  contenido.principios.sort(
    (a, b) => ORDEN_PRINCIPIOS.indexOf(a.clave) - ORDEN_PRINCIPIOS.indexOf(b.clave),
  );
  return contenido;
}

/** Año calendario en Lima (no en la zona del servidor). */
export function anioEnLima(fecha: Date): number {
  const anio = new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    year: "numeric",
  }).format(fecha);
  return Number(anio);
}

/**
 * Años completos que con seguridad pasaron desde la fundación, sabiendo solo el año.
 * Si se fundó a fines de ese año, recién al cerrar el año siguiente se cumple el primero:
 * por eso se resta uno más. Se muestra como «más de N años».
 */
export function aniosDeTrayectoria(anioFundacion: number, hoy: Date): number {
  return Math.max(0, anioEnLima(hoy) - anioFundacion - 1);
}

/** Líneas de especialización que nombran los textos de Grovelab. */
export type LineaEspecialidad = {
  clave: "nutricion" | "bioestimulacion" | "proteccion";
  nombre: string;
  /** Cómo reconocer las categorías del catálogo que pertenecen a la línea. */
  categorias: RegExp;
};

const LINEAS: (LineaEspecialidad & { enTexto: RegExp })[] = [
  {
    clave: "nutricion",
    nombre: "Nutrición vegetal",
    enTexto: /nutricion vegetal/,
    categorias: /nutric|fertiliz/,
  },
  {
    clave: "bioestimulacion",
    nombre: "Bioestimulación",
    enTexto: /bioestimulacion/,
    categorias: /bioestimul/,
  },
  {
    clave: "proteccion",
    nombre: "Protección fitosanitaria",
    enTexto: /proteccion (?:fitosanitaria|de cultivos)/,
    categorias: /fungic|insectic|herbic|acaric|nematic|fitosanit/,
  },
];

export type CategoriaCatalogo = { nombre: string; slug: string };

export type EspecialidadNosotros = {
  clave: LineaEspecialidad["clave"];
  nombre: string;
  categorias: CategoriaCatalogo[];
  /** Con una sola categoría, el catálogo ya filtrado; con varias o ninguna, el catálogo completo. */
  href: string;
};

/** Solo las líneas que aparecen escritas en los textos de Nosotros. */
export function componerEspecialidades(
  textos: readonly string[],
  categorias: readonly CategoriaCatalogo[],
): EspecialidadNosotros[] {
  const texto = normalizar(textos.join(" "));
  return LINEAS.filter((linea) => linea.enTexto.test(texto)).map((linea) => {
    const propias = categorias.filter((c) => linea.categorias.test(normalizar(c.nombre)));
    const unica = propias.length === 1 ? propias[0] : undefined;
    return {
      clave: linea.clave,
      nombre: linea.nombre,
      categorias: propias,
      href: unica
        ? `/productos?categoria=${encodeURIComponent(unica.slug)}`
        : "/productos",
    };
  });
}
