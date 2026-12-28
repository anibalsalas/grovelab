"use client";

import { useConfig } from "@payloadcms/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Grupo «General» con el enlace «Inicio» al principio del menú lateral. Reutiliza las clases
 * del menú nativo de Payload (`nav-group`, `nav__link`), así que toma su estilo de panel-menu.css.
 * Se registra en `admin.components.beforeNavLinks` (payload.config.ts).
 */
export function EnlaceInicio() {
  const { config } = useConfig();
  const rutaAdmin = config.routes.admin;
  const pathname = usePathname();
  const activo = pathname === rutaAdmin || pathname === `${rutaAdmin}/`;

  return (
    <div className="nav-group" id="nav-group-General">
      <div className="nav-group__label">General</div>
      {activo ? (
        <div className="nav__link" id="nav-inicio" aria-current="page">
          <div className="nav__link-indicator" />
          <span className="nav__link-label">Inicio</span>
        </div>
      ) : (
        <Link className="nav__link" id="nav-inicio" href={rutaAdmin} prefetch={false}>
          <span className="nav__link-label">Inicio</span>
        </Link>
      )}
    </div>
  );
}
