import { aniosDeTrayectoria, componerContenidoNosotros } from "@/lib/nosotros/contenido-nosotros";

export type IndicadorServicios = {
  /** Cifra numérica (se anima) o texto (se muestra tal cual). */
  valor: number | string;
  prefijo?: string;
  etiqueta: string;
};

type EntradaIndicadores = {
  /** Bloques de «Nosotros» del panel: de ahí sale el año de fundación, si está escrito. */
  bloquesNosotros: Parameters<typeof componerContenidoNosotros>[0];
  /** Certificaciones y cifras marcadas como confirmadas en el panel. */
  certificaciones: readonly { etiqueta: string; valor: string }[];
  hoy: Date;
};

/**
 * Indicadores de confianza de la página Servicios. Solo datos que ya están verificados en el
 * panel: los años de trayectoria se calculan desde el año de fundación escrito en Nosotros, y
 * las certificaciones solo entran si Grovelab las confirmó. No hay cifras de clientes,
 * importaciones, ahorros ni plazos: si no hay dato, no hay indicador.
 */
export function componerIndicadores({
  bloquesNosotros,
  certificaciones,
  hoy,
}: EntradaIndicadores): IndicadorServicios[] {
  const indicadores: IndicadorServicios[] = [];

  const anioFundacion = componerContenidoNosotros(bloquesNosotros).historia?.anioFundacion;
  if (anioFundacion) {
    const anios = aniosDeTrayectoria(anioFundacion, hoy);
    if (anios > 0) {
      indicadores.push({ valor: anios, prefijo: "Más de", etiqueta: "años de trayectoria en el agro" });
    }
  }

  for (const certificacion of certificaciones) {
    indicadores.push({ valor: certificacion.valor, etiqueta: certificacion.etiqueta });
  }

  return indicadores;
}
