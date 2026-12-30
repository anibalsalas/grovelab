import Image from "next/image";
import Link from "next/link";

import logoGrovelab from "@/images/grovelab-logo.png";

import estilos from "./logo-menu.module.css";

/**
 * Logotipo oficial de Grovelab al inicio del menú lateral del panel. Es el mismo
 * logotipo del sitio, sobre una pastilla crema para que se lea sobre el verde del menú.
 * Se registra en `admin.components.beforeNavLinks` (payload.config.ts): es la vía
 * soportada por Payload para añadir contenido al menú sin reemplazarlo (plan 07, F4).
 */
export function LogoMenu() {
  return (
    <Link href="/admin" className={estilos.enlace} aria-label="Grovelab, ir al panel de control">
      <Image src={logoGrovelab} alt="" className={estilos.logo} priority sizes="10rem" />
    </Link>
  );
}
