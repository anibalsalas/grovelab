/**
 * Ordena el contenido de «Servicios» que llega del panel (lead + lista título/descripción)
 * en las piezas que usa la página. No inventa nada: solo reconoce, dentro de los textos de
 * Grovelab, los alcances, beneficios, referencias normativas y públicos que ya están escritos.
 * Si un texto cambia y una pieza deja de reconocerse, esa pieza desaparece; el párrafo
 * original del servicio siempre se muestra completo.
 */

/** Iconos que usa la página (los que no existen en Nosotros se dibujan en `icono-servicio`). */
export type IconoServicio =
  | "gota"
  | "brote"
  | "escudo"
  | "brujula"
  | "flecha"
  | "documento"
  | "contenedor"
  | "camion"
  | "edificio"
  | "almacen"
  | "globo"
  | "mensaje"
  | "aviso"
  | "check";

export type ServicioPanel = { titulo: string; descripcion: string | null };

export type ClaveServicio = "importacion" | "asesoria" | "otro";

export type Alcance = {
  etiqueta: string;
  /** Matiz que el propio texto da a este alcance; nunca un dato agregado. */
  detalle: string | null;
  icono: IconoServicio;
};

export type ServicioComposed = {
  titulo: string;
  descripcion: string | null;
  clave: ClaveServicio;
  alcances: Alcance[];
  beneficios: string[];
  /** Normas o entidades nombradas en el texto («Ley 30.190», «SENASA»), tal como aparecen. */
  referencias: string[];
};

export type Segmento = {
  clave: "agricultores" | "agroindustria" | "distribuidores" | "importadores";
  etiqueta: string;
  /** Cómo se describe la persona en el mensaje de WhatsApp. */
  perfil: string;
  icono: IconoServicio;
  /** Servicio del panel en cuyo texto aparece este público. */
  servicio: string;
};

export type Pilar = {
  clave: "especializacion" | "asesoria" | "logistica";
  titulo: string;
  texto: string;
  icono: IconoServicio;
};

export type ContenidoServicios = {
  servicios: ServicioComposed[];
  segmentos: Segmento[];
  pilares: Pilar[];
};

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function clasificarServicio(titulo: string): ClaveServicio {
  const t = normalizar(titulo);
  if (t.includes("asesor") || t.includes("logistic") || t.includes("tramite")) {
    return "asesoria";
  }
  if (t.includes("importacion")) {
    return "importacion";
  }
  return "otro";
}

const PATRON_LEY = /\bLey\s+\d[\d.]*\d/g;

/** «Ley 30.190», «SENASA»… exactamente como están escritos en el texto. */
export function extraerReferencias(texto: string): string[] {
  const referencias = new Set<string>();
  for (const ley of texto.match(PATRON_LEY) ?? []) {
    referencias.add(ley.replace(/\s+/g, " "));
  }
  if (/\bSENASA\b/.test(texto)) {
    referencias.add("SENASA");
  }
  return [...referencias];
}

type ReglaAlcance = {
  /** Se prueba contra el texto sin tildes y en minúsculas. */
  patron: RegExp;
  etiqueta: string;
  icono: IconoServicio;
  detalle?: (normalizado: string, original: string) => string | null;
};

function detalleRegimen(normalizado: string, original: string): string | null {
  if (!/regimen de consumo propio/.test(normalizado)) {
    return null;
  }
  const ley = original.match(PATRON_LEY)?.[0];
  return ley
    ? `Bajo el régimen de consumo propio de la ${ley}`
    : "Bajo el régimen de consumo propio";
}

const ALCANCES_IMPORTACION: ReglaAlcance[] = [
  {
    patron: /agroquimicos genericos/,
    etiqueta: "Agroquímicos genéricos",
    icono: "escudo",
    detalle: detalleRegimen,
  },
  { patron: /productos nutricionales/, etiqueta: "Productos nutricionales", icono: "gota" },
  { patron: /bioestimulantes/, etiqueta: "Bioestimulantes", icono: "brote" },
];

const ALCANCES_ASESORIA: ReglaAlcance[] = [
  {
    patron: /asesor/,
    etiqueta: "Asesoría en importaciones",
    icono: "brujula",
    detalle: (n) =>
      /empresas y personas naturales/.test(n)
        ? "Para empresas y personas naturales que desean importar insumos agrícolas"
        : null,
  },
  { patron: /tramite/, etiqueta: "Trámites", icono: "documento" },
  { patron: /nacionaliz/, etiqueta: "Nacionalización", icono: "contenedor" },
  { patron: /transporte local/, etiqueta: "Transporte local", icono: "camion" },
];

function aplicarReglas(reglas: ReglaAlcance[], original: string): Alcance[] {
  const normalizado = normalizar(original);
  return reglas
    .filter((regla) => regla.patron.test(normalizado))
    .map((regla) => ({
      etiqueta: regla.etiqueta,
      icono: regla.icono,
      detalle: regla.detalle?.(normalizado, original) ?? null,
    }));
}

function componerServicio(servicio: ServicioPanel, lead: string): ServicioComposed {
  const clave = clasificarServicio(servicio.titulo);
  const propio = `${servicio.titulo}. ${servicio.descripcion ?? ""}`;
  // El lead resume los servicios («asesoría en trámites»): solo aporta a la asesoría.
  const contexto = clave === "asesoria" ? `${propio} ${lead}` : propio;
  const normalizado = normalizar(contexto);

  const beneficios: string[] = [];
  if (clave === "importacion" && /necesidades de cada cultivo/.test(normalizado)) {
    beneficios.push("Productos según las necesidades de cada cultivo");
  }
  if (clave === "asesoria" && /evitar costos imprevistos/.test(normalizado)) {
    beneficios.push("Evitar costos imprevistos");
  }

  return {
    titulo: servicio.titulo,
    descripcion: servicio.descripcion,
    clave,
    alcances:
      clave === "importacion"
        ? aplicarReglas(ALCANCES_IMPORTACION, contexto)
        : clave === "asesoria"
          ? aplicarReglas(ALCANCES_ASESORIA, contexto)
          : [],
    beneficios,
    referencias: extraerReferencias(propio),
  };
}

type ReglaSegmento = Omit<Segmento, "servicio"> & { patron: RegExp };

const REGLAS_SEGMENTO: ReglaSegmento[] = [
  {
    clave: "agricultores",
    patron: /agricultores/,
    etiqueta: "Agricultores",
    perfil: "agricultor",
    icono: "brote",
  },
  {
    clave: "agroindustria",
    patron: /agroindustri/,
    etiqueta: "Empresas agroindustriales",
    perfil: "empresa agroindustrial",
    icono: "edificio",
  },
  {
    clave: "distribuidores",
    patron: /distribuidores/,
    etiqueta: "Distribuidores",
    perfil: "distribuidor",
    icono: "almacen",
  },
  {
    clave: "importadores",
    patron: /personas naturales[^.]*importar/,
    etiqueta: "Empresas y personas naturales que desean importar insumos agrícolas",
    perfil: "empresa o persona natural interesada en importar insumos agrícolas",
    icono: "globo",
  },
];

function componerSegmentos(servicios: ServicioPanel[]): Segmento[] {
  const segmentos: Segmento[] = [];
  for (const { patron, ...regla } of REGLAS_SEGMENTO) {
    const origen = servicios.find((s) =>
      patron.test(normalizar(`${s.titulo}. ${s.descripcion ?? ""}`)),
    );
    if (origen) {
      segmentos.push({ ...regla, servicio: origen.titulo });
    }
  }
  return segmentos;
}

function componerPilares(servicios: ServicioPanel[], lead: string): Pilar[] {
  const normalizado = normalizar(
    [lead, ...servicios.map((s) => `${s.titulo}. ${s.descripcion ?? ""}`)].join(" "),
  );
  const pilares: Pilar[] = [];

  if (/necesidades de cada cultivo/.test(normalizado) && /nutricionales|bioestimulantes/.test(normalizado)) {
    pilares.push({
      clave: "especializacion",
      titulo: "Especialización agrícola",
      texto: "Productos nutricionales y bioestimulantes según las necesidades de cada cultivo.",
      icono: "brote",
    });
  }
  if (/asesor/.test(normalizado) && /personas naturales/.test(normalizado)) {
    pilares.push({
      clave: "asesoria",
      titulo: "Asesoría para importar",
      texto: "Asesoramos a empresas y personas naturales que desean importar insumos agrícolas.",
      icono: "brujula",
    });
  }
  if (/nacionaliz/.test(normalizado) && /transporte local/.test(normalizado)) {
    pilares.push({
      clave: "logistica",
      titulo: "Acompañamiento logístico",
      texto: `Apoyamos en nacionalización y transporte local${
        /evitar costos imprevistos/.test(normalizado) ? " para evitar costos imprevistos" : ""
      }.`,
      icono: "camion",
    });
  }
  return pilares;
}

export function componerContenidoServicios(
  servicios: ServicioPanel[],
  lead: string,
): ContenidoServicios {
  return {
    servicios: servicios.map((s) => componerServicio(s, lead)),
    segmentos: componerSegmentos(servicios),
    pilares: componerPilares(servicios, lead),
  };
}
