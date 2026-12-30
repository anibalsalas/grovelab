import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./celdas-listado.module.css";

type Props = DefaultServerCellComponentProps & { vacio: string; campo?: string };

/** Texto largo recortado a una línea (el texto completo queda en `title`); sin texto muestra `vacio` en gris. */
export function CeldaTextoCorto({ cellData, rowData, vacio, campo }: Props) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const valor = campo ? rowData[campo] : cellData;
  const texto = typeof valor === "string" ? valor.trim() : "";
  if (!texto) {
    return <span className={estilos.vacio}>{vacio}</span>;
  }
  return (
    <span className={estilos.corto} title={texto}>
      {texto}
    </span>
  );
}
