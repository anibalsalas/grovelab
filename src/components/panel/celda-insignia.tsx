import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./celdas-listado.module.css";

type Props = DefaultServerCellComponentProps & { textoSi: string; textoNo?: string };

/** Celda de una casilla: insignia con texto si está marcada; si no, `textoNo` o un guion. Se registra con `celdaInsignia(...)`. */
export function CeldaInsignia({ cellData, textoSi, textoNo }: Props) {
  if (cellData === true) {
    return <span className={`${estilos.insignia} ${estilos.si}`}>{textoSi}</span>;
  }
  return textoNo ? <span className={`${estilos.insignia} ${estilos.no}`}>{textoNo}</span> : <span aria-label="No">—</span>;
}
