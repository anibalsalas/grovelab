import estilos from "./cabecera-panel.module.css";

/**
 * Enlace «Ver sitio público» en el encabezado del panel. Abre el sitio en otra pestaña
 * (el panel no se cierra) y lo avisa a los lectores de pantalla. Se registra en
 * `admin.components.actions`.
 */
export function VerSitio() {
  return (
    <a href="/" target="_blank" rel="noopener noreferrer" className={estilos.verSitio}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M14 4h6v6" />
        <path d="M20 4l-9 9" />
        <path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5" />
      </svg>
      <span className={estilos.verSitioTexto}>Ver sitio público</span>
      <span className={estilos.soloLectores}>(se abre en otra pestaña)</span>
    </a>
  );
}
