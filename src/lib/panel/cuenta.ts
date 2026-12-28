/**
 * Textos del menú de cuenta del panel (plan 07, F4). Funciones puras: el usuario del panel
 * solo tiene correo y rol, así que el «nombre» sale de la parte local del correo.
 */

const ROLES: Record<string, string> = {
  administrador: "Administrador",
  editor: "Editor",
  ventas: "Ventas",
};

export function etiquetaRol(rol: unknown): string {
  return (typeof rol === "string" && Object.hasOwn(ROLES, rol) ? ROLES[rol] : undefined) ?? "Usuario";
}

/** Parte local del correo (antes de la @), o «Usuario» si no hay. */
export function nombreVisible(email: unknown): string {
  const local = typeof email === "string" ? email.split("@")[0] : "";
  return local || "Usuario";
}

/** Dos letras para el avatar: iniciales de las partes del nombre o sus dos primeras letras. */
export function iniciales(email: unknown): string {
  const nombre = nombreVisible(email);
  const partes = nombre.split(/[._\-\s]+/).filter(Boolean);
  const [primera = "", segunda = ""] = partes;
  const letras = segunda ? `${primera.charAt(0)}${segunda.charAt(0)}` : nombre.slice(0, 2);
  return letras.toUpperCase() || "U";
}
