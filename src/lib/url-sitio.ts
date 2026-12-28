const LOCAL_POR_DEFECTO = "http://localhost:3000";

/** URL pública del sitio, sin barra final (plan 08, F1-T03). */
export function urlSitio(): string {
  const valor = process.env.NEXT_PUBLIC_SITE_URL ?? LOCAL_POR_DEFECTO;
  return valor.replace(/\/+$/, "");
}
