import estilos from "./cabecera-panel.module.css";

/**
 * Ícono de casa al inicio de las migas del panel (reemplaza el logotipo de Payload).
 * Payload lo pinta dentro de un enlace al panel de control sin nombre accesible:
 * el texto oculto se lo da. Se registra en `admin.components.graphics.Icon`.
 */
export function IconoInicio() {
  return (
    <span className={estilos.iconoInicio}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M3 11l9-8 9 8" />
        <path d="M5 10v10h5v-6h4v6h5V10" />
      </svg>
      <span className={estilos.soloLectores}>Ir al panel de control</span>
    </span>
  );
}
