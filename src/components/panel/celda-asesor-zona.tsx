import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./celdas-listado.module.css";

/** Celda «Asesor» del listado de Zonas: nombre y cargo. No muestra el número de WhatsApp. */
export function CeldaAsesorZona({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const nombre = typeof rowData.asesorNombre === "string" ? rowData.asesorNombre.trim() : "";
  const cargo = typeof rowData.asesorCargo === "string" ? rowData.asesorCargo.trim() : "";
  if (!nombre && !cargo) {
    return <span className={estilos.vacio}>Sin asesor</span>;
  }
  return (
    <div className={estilos.asesor}>
      {nombre ? <span className={estilos.asesorNombre}>{nombre}</span> : null}
      {cargo ? <span className={estilos.apoyo}>{cargo}</span> : null}
    </div>
  );
}
