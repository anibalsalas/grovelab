import Image from "next/image";
import Link from "next/link";
import type { DefaultServerCellComponentProps } from "payload";

import { cargarMedio } from "@/lib/panel/medios-lote";

import estilos from "./listado-productos.module.css";

/**
 * Celda «Producto» del listado: miniatura de la foto principal, nombre (enlace a la edición)
 * y una línea de apoyo (resumen o ingrediente activo). Se registra como `Cell` del campo
 * `nombre` en `collections/productos.ts`; el listado trae solo los campos que pide `forceSelect`.
 */
export async function CeldaProducto({ cellData, rowData, payload }: DefaultServerCellComponentProps) {
  // Payload ejecuta las celdas sin datos al calcular el estado de la tabla en las vistas de edición: sin fila no hay nada que mostrar (plan 07, D17).
  if (!rowData) {
    return null;
  }
  const nombre = String(cellData ?? rowData.nombre ?? "");
  const primera: unknown = Array.isArray(rowData.galeria) ? rowData.galeria[0] : undefined;
  const idFoto =
    typeof primera === "number"
      ? primera
      : typeof primera === "object" && primera !== null && "id" in primera
        ? Number((primera as { id: unknown }).id)
        : undefined;
  const foto = idFoto ? await cargarMedio(payload, idFoto) : undefined;
  const apoyo = String(rowData.resumen || rowData.ingredienteActivo || "");
  const ruta = `${payload.config.routes.admin}/collections/productos/${rowData.id}`;

  return (
    <div className={estilos.producto}>
      {foto?.url ? (
        <Image
          src={foto.url}
          alt=""
          width={112}
          height={112}
          sizes="3.5rem"
          className={estilos.miniatura}
        />
      ) : (
        <span className={estilos.sinFoto} aria-hidden="true" />
      )}
      <div className={estilos.textos}>
        <Link href={ruta} className={estilos.nombre}>
          {nombre}
        </Link>
        {apoyo ? <span className={estilos.apoyo}>{apoyo}</span> : null}
      </div>
    </div>
  );
}
