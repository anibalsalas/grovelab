const LARGO_MAXIMO = 100;

/**
 * Convierte un texto en un slug para URL: sin tildes, en minúsculas y con guiones.
 * Ejemplos: "Látigo" → "latigo"; "Sinotomil 90% SC" → "sinotomil-90-sc".
 * Aplicarlo a un slug ya válido lo deja igual.
 */
export function slugificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LARGO_MAXIMO)
    .replace(/-+$/g, "");
}
