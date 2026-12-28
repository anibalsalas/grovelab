import type { UIField } from "payload";

/**
 * Encabezado de sección para formularios del panel: campo `ui` (no guarda datos) que dibuja
 * un título y una línea de ayuda. Los textos viajan como `clientProps` del componente.
 * Va con import relativo `.ts` porque lo carga el CLI de Payload (como el resto de `collections/`).
 */
export function campoEncabezado(
  nombre: string,
  titulo: string,
  descripcion: string,
  enBarraLateral = false,
): UIField {
  return {
    name: nombre,
    type: "ui",
    admin: {
      // Es solo un rótulo de pantalla: no debe ofrecerse como columna del listado ni en la edición en lote.
      disableListColumn: true,
      disableBulkEdit: true,
      ...(enBarraLateral ? { position: "sidebar" as const } : {}),
      components: {
        Field: {
          path: "/components/panel/encabezado-seccion#EncabezadoSeccion",
          clientProps: { titulo, descripcion },
        },
      },
    },
  };
}
