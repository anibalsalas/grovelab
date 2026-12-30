import type { UIField } from "payload";

type OpcionesMiniatura = {
  /** Campo de relación con Medios que se previsualiza (`galeria`, `imagen`). */
  campo: string;
  /** Rótulo sobre la vista previa: «Miniatura del producto». */
  etiqueta: string;
  /** Texto cuando aún no hay imagen. */
  textoVacio: string;
};

/**
 * Vista previa de la imagen principal en la barra lateral del formulario: campo `ui` (no guarda datos ni cambia el
 * esquema). Va con import relativo `.ts` porque lo carga el CLI de Payload (como el resto de `collections/`).
 */
export function campoMiniatura(nombre: string, opciones: OpcionesMiniatura): UIField {
  return {
    name: nombre,
    type: "ui",
    admin: {
      // Vista previa solo de pantalla: no se ofrece como columna del listado ni en la edición en lote.
      disableListColumn: true,
      disableBulkEdit: true,
      position: "sidebar",
      components: {
        Field: { path: "/components/panel/miniatura-documento#MiniaturaDocumento", clientProps: opciones },
      },
    },
  };
}
