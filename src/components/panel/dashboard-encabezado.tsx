import estilos from "./dashboard.module.css";

/** Título de la pantalla de inicio del panel (widget `panel-encabezado`). */
export function DashboardEncabezado() {
  return (
    <header className={estilos.encabezado}>
      <h1 className={estilos.titulo}>Panel de control</h1>
      <p className={estilos.subtitulo}>Gestiona el catálogo, la actividad comercial y el contenido de Grovelab.</p>
    </header>
  );
}
