"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import estilos from "./acceso.module.css";

const ID_CAMPO_CONTRASENA = "field-password";

function buscarCampo(): HTMLInputElement | null {
  const campo = document.getElementById(ID_CAMPO_CONTRASENA);
  return campo instanceof HTMLInputElement ? campo : null;
}

/** El campo lo pinta Payload en el cliente: se avisa cuando aparece en el DOM. */
function suscribir(avisar: () => void) {
  const observador = new MutationObserver(avisar);
  observador.observe(document.body, { childList: true, subtree: true });
  return () => observador.disconnect();
}

/**
 * Botón «Mostrar/Ocultar contraseña» para el campo nativo de Payload.
 *
 * El `LoginForm` de Payload no ofrece este control ni se puede reemplazar sin
 * duplicar su autenticación, así que se acopla al campo ya renderizado: el botón
 * se pinta con un portal junto al input. No lee, guarda ni transmite el valor de
 * la contraseña; solo cambia el `type` del input (password ↔ text). También
 * declara `autocomplete="current-password"`, porque Payload lo deja en "off" y
 * eso estorba a los gestores de contraseñas.
 */
export function AlternarContrasena() {
  const campo = useSyncExternalStore(suscribir, buscarCampo, () => null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!campo) return;
    campo.setAttribute("autocomplete", "current-password");
    return () => {
      const entrada = buscarCampo();
      if (entrada) entrada.type = "password";
    };
  }, [campo]);

  const anfitrion = campo?.parentElement;
  if (!campo || !anfitrion) return null;

  const alternar = () => {
    const siguiente = !visible;
    const entrada = buscarCampo();
    if (entrada) entrada.type = siguiente ? "text" : "password";
    setVisible(siguiente);
  };

  return createPortal(
    <button
      type="button"
      className={estilos.botonOjo}
      onClick={alternar}
      aria-pressed={visible}
      aria-controls={ID_CAMPO_CONTRASENA}
      aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
      data-visible={visible}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <g className={estilos.ojoAbierto}>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </g>
        <g className={estilos.ojoCerrado}>
          <path d="M3 3l18 18" />
          <path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.5 6.7A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4-.9" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </g>
      </svg>
    </button>,
    anfitrion,
  );
}
