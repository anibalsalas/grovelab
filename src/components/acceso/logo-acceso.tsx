import Image from "next/image";

import logoGrovelab from "@/images/grovelab-logo.png";

import estilos from "./acceso.module.css";

/**
 * Logotipo oficial de Grovelab para la pantalla de acceso del panel.
 * Se registra en `admin.components.graphics.Logo` (payload.config.ts): es la vía
 * soportada por Payload para sustituir su logotipo, sin tocar `node_modules`.
 */
export function LogoAcceso() {
  return (
    <Image
      src={logoGrovelab}
      alt="Grovelab"
      className={estilos.logo}
      priority
      sizes="12rem"
    />
  );
}
