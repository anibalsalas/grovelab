import type { DefaultServerCellComponentProps } from "payload";

import { etiquetaRol } from "@/lib/panel/cuenta";

import estilos from "./celdas-listado.module.css";

/** Celda «Rol» del listado de Usuarios, con la misma etiqueta que el menú de cuenta. */
export function CeldaRolUsuario({ cellData }: DefaultServerCellComponentProps) {
  return <span className={`${estilos.insignia} ${estilos.imagen}`}>{etiquetaRol(cellData)}</span>;
}
