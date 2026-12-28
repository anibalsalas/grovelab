import Image from "next/image";
import type { DefaultServerCellComponentProps } from "payload";

import estilos from "./celdas-listado.module.css";

/** URL de la miniatura generada al subir; los archivos anteriores a `imageSizes` no la tienen. */
function urlMiniatura(rowData: Record<string, unknown>): string {
  const sizes = rowData.sizes as { miniatura?: { url?: unknown } } | undefined;
  const url = sizes?.miniatura?.url;
  return typeof url === "string" ? url : "";
}

/** Vista previa de un archivo de Medios: la miniatura (o la original si no la tiene) o un recuadro «PDF». */
export function CeldaMiniaturaMedio({ rowData }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const mime = typeof rowData.mimeType === "string" ? rowData.mimeType : "";
  const original = typeof rowData.url === "string" ? rowData.url : "";
  const url = urlMiniatura(rowData) || original;
  if (mime.startsWith("image/") && url) {
    return <Image src={url} alt="" width={128} height={128} sizes="4rem" className={estilos.vista} />;
  }
  return (
    <span className={estilos.vistaPdf} aria-hidden="true">
      {mime === "application/pdf" ? "PDF" : "—"}
    </span>
  );
}
