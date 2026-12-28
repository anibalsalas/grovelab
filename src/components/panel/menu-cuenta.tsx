"use client";

import { useAuth, useConfig } from "@payloadcms/ui";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { etiquetaRol, iniciales, nombreVisible } from "@/lib/panel/cuenta";

import estilos from "./cabecera-panel.module.css";

/**
 * Menú de la persona que inició sesión (avatar con iniciales, nombre y rol) con «Mi cuenta» y
 * «Cerrar sesión». Reemplaza el ícono que solo llevaba a Mi cuenta. Se registra en
 * `admin.components.actions`. Patrón de botón con menú desplegable: se cierra con Escape,
 * al hacer clic fuera o al elegir una opción; no usa gestos que dependan del puntero.
 */
export function MenuCuenta() {
  const { user } = useAuth();
  const { config } = useConfig();
  const [abierto, setAbierto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const idMenu = useId();

  useEffect(() => {
    if (!abierto) {
      return;
    }
    const alHacerClic = (evento: MouseEvent) => {
      if (!raiz.current?.contains(evento.target as Node)) {
        setAbierto(false);
      }
    };
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    };
    document.addEventListener("mousedown", alHacerClic);
    document.addEventListener("keydown", alTeclear);
    return () => {
      document.removeEventListener("mousedown", alHacerClic);
      document.removeEventListener("keydown", alTeclear);
    };
  }, [abierto]);

  if (!user) {
    return null;
  }

  const correo = (user as { email?: string }).email;
  const rol = etiquetaRol((user as { role?: string }).role);
  const nombre = nombreVisible(correo);
  const admin = config.routes.admin;

  return (
    <div className={estilos.cuenta} ref={raiz}>
      <button
        ref={boton}
        type="button"
        className={estilos.cuentaBoton}
        aria-expanded={abierto}
        aria-controls={idMenu}
        onClick={() => setAbierto((valor) => !valor)}
      >
        <span className={estilos.avatar} aria-hidden="true">
          {iniciales(correo)}
        </span>
        <span className={estilos.cuentaTextos}>
          <span className={estilos.cuentaNombre}>{nombre}</span>
          <span className={estilos.cuentaRol}>{rol}</span>
        </span>
        <svg className={estilos.flecha} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 9l6 6 6-6" />
        </svg>
        <span className={estilos.soloLectores}>Menú de cuenta</span>
      </button>
      {abierto ? (
        <div id={idMenu} className={estilos.cuentaMenu}>
          <p className={estilos.cuentaCorreo}>{correo}</p>
          <Link href={`${admin}/account`} className={estilos.cuentaOpcion} onClick={() => setAbierto(false)}>
            Mi cuenta
          </Link>
          <Link href={`${admin}/logout`} className={estilos.cuentaOpcion} prefetch={false}>
            Cerrar sesión
          </Link>
        </div>
      ) : null}
    </div>
  );
}
