/**
 * Fechas del filtro del listado de Pedidos. La gente piensa en días de Lima (UTC−5, sin horario de
 * verano), pero la base guarda instantes en UTC: estas funciones convierten entre las dos.
 */

const ZONA = "America/Lima";
const DIA = /^\d{4}-\d{2}-\d{2}$/;

/** «2026-12-17» → instante ISO del inicio (00:00) o del fin (23:59:59.999) de ese día en Lima. */
export function diaLimaAIso(dia: string, limite: "inicio" | "fin"): string | undefined {
  if (!DIA.test(dia)) {
    return undefined;
  }
  const hora = limite === "inicio" ? "T00:00:00.000-05:00" : "T23:59:59.999-05:00";
  const fecha = new Date(`${dia}${hora}`);
  return Number.isNaN(fecha.getTime()) ? undefined : fecha.toISOString();
}

/** Instante ISO → día de Lima («2026-12-18T04:59:59.999Z» → «2026-12-17»), o cadena vacía si no es válido. */
export function isoADiaLima(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(fecha);
}
