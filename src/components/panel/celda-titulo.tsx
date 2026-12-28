import Image from "next/image";
import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { idDeRelacion, textoApoyo } from "@/lib/panel/listados";
import { cargarMedio } from "@/lib/panel/medios-lote";

import estilos from "./listado-productos.module.css";

type Props = DefaultServerCellComponentProps & {
  coleccion: string;
  campoApoyo?: string;
  subcampoApoyo?: string;
  campoImagen?: string;
  campoAlternativo?: string;
};

/**
 * Celda de título de los listados del panel: miniatura opcional (foto de un campo de relación con Medios),
 * título que enlaza a la edición y una línea de apoyo. Se registra con `celdaTitulo(...)`
 * (`lib/panel/columnas-listado.ts`), que pasa de qué campos leer. Las fotos de todas las filas se piden
 * en una sola consulta (`medios-lote`).
 */
export async function CeldaTitulo({
  cellData,
  rowData,
  payload,
  coleccion,
  campoApoyo,
  subcampoApoyo,
  campoImagen,
  campoAlternativo,
}: Props) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const propio = typeof cellData === "string" ? cellData.trim() : "";
  const alternativo = campoAlternativo && typeof rowData[campoAlternativo] === "string" ? String(rowData[campoAlternativo]) : "";
  const titulo = propio || alternativo || "Sin título";
  const apoyo = campoApoyo ? textoApoyo(rowData[campoApoyo], subcampoApoyo) : "";
  const idFoto = campoImagen ? idDeRelacion(rowData[campoImagen]) : undefined;
  const foto = idFoto ? await cargarMedio(payload, idFoto) : undefined;
  const ruta = `${payload.config.routes.admin}/collections/${coleccion}/${rowData.id}`;

  return (
    <div className={estilos.producto}>
      {campoImagen ? (
        foto?.url ? (
          <Image src={foto.url} alt="" width={112} height={112} sizes="3.5rem" className={estilos.miniatura} />
        ) : (
          <span className={estilos.sinFoto} aria-hidden="true" />
        )
      ) : null}
      <div className={estilos.textos}>
        <Link href={ruta} className={estilos.nombre}>
          {titulo}
        </Link>
        {apoyo ? <span className={estilos.apoyo}>{apoyo}</span> : null}
      </div>
    </div>
  );
}
