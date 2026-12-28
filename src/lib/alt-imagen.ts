type EntradaAlt = {
  /** `alt` que llega en la petición (`undefined` si no lo trae). */
  alt: unknown;
  /** `alt` ya guardado, si el medio existe. */
  altGuardado: unknown;
  mimetype: string | undefined;
  nombreArchivo: string | undefined;
};

function hayTexto(valor: unknown): valor is string {
  return typeof valor === "string" && valor.trim() !== "";
}

/**
 * Convierte el nombre de un archivo en un texto legible: `adetex-1l.png` → «Adetex 1l».
 * Devuelve vacío si no queda nada útil (por ejemplo `1234.jpg`).
 */
export function altDesdeNombreArchivo(nombreArchivo: string): string {
  const sinExtension = nombreArchivo.replace(/\.[a-z0-9]{2,5}$/i, "");
  const texto = sinExtension.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!/\p{L}/u.test(texto)) {
    return "";
  }
  return texto.charAt(0).toLocaleUpperCase("es") + texto.slice(1);
}

/**
 * Decide el texto alternativo que se guarda. Devuelve `undefined` cuando no hay que tocar nada.
 * - Lo que escribió el administrador se respeta.
 * - Una actualización que no trae el campo no pisa el que ya estaba guardado.
 * - Solo se completa en imágenes (no en PDF) y solo si el campo queda vacío.
 */
export function resolverAlt({
  alt,
  altGuardado,
  mimetype,
  nombreArchivo,
}: EntradaAlt): string | undefined {
  const actual = alt !== undefined ? alt : altGuardado;
  if (hayTexto(actual)) {
    return undefined;
  }
  if (!mimetype?.startsWith("image/") || !hayTexto(nombreArchivo)) {
    return undefined;
  }
  return altDesdeNombreArchivo(nombreArchivo) || undefined;
}
