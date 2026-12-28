export type ItemMensaje = {
  nombre: string;
  presentacion: string;
  cantidad: number;
};

export type DatosMensaje = {
  items: readonly ItemMensaje[];
  /** Solo si el pedido se guardó en el panel. */
  numeroPedido?: number;
  /** Solo si hay política publicada y se pidió el dato. */
  nombre?: string;
  zona?: string;
  ciudad?: string;
  cultivo?: string;
  hectareas?: number;
};

/** Presentaciones de un mismo producto, juntas y en el orden en que se agregaron. */
type ProductoAgrupado = {
  nombre: string;
  lineas: { presentacion: string; cantidad: number }[];
};

function agruparPorProducto(items: readonly ItemMensaje[]): ProductoAgrupado[] {
  const grupos: ProductoAgrupado[] = [];
  for (const item of items) {
    const linea = { presentacion: item.presentacion, cantidad: item.cantidad };
    const existente = grupos.find((g) => g.nombre === item.nombre);
    if (existente) {
      existente.lineas.push(linea);
    } else {
      grupos.push({ nombre: item.nombre, lineas: [linea] });
    }
  }
  return grupos;
}

function formatearNumeroPedido(numero: number): string {
  return String(numero).padStart(4, "0");
}

function formatearHectareas(valor: number): string {
  return valor.toLocaleString("es-PE", { maximumFractionDigits: 1 });
}

/**
 * Texto del pedido que se abre en WhatsApp. No incluye el teléfono: WhatsApp ya lo muestra.
 * Un producto con una sola presentación va en una línea; con varias, el nombre una vez
 * y una línea por presentación. Cierra con el total de unidades y la petición de
 * confirmar precio y disponibilidad (el sitio no publica ni inventa ninguno de los dos).
 */
export function construirMensaje(datos: DatosMensaje): string {
  const encabezado =
    datos.numeroPedido === undefined
      ? "Hola Grovelab, quiero cotizar este pedido:"
      : `Hola Grovelab, quiero cotizar este pedido (N.º ${formatearNumeroPedido(datos.numeroPedido)}):`;

  const lineas = [encabezado];
  for (const grupo of agruparPorProducto(datos.items)) {
    const [unica, ...resto] = grupo.lineas;
    if (unica && resto.length === 0) {
      lineas.push(`• ${grupo.nombre} — ${unica.presentacion} × ${unica.cantidad}`);
      continue;
    }
    lineas.push(`• ${grupo.nombre}`);
    for (const linea of grupo.lineas) {
      lineas.push(`  - ${linea.presentacion} × ${linea.cantidad}`);
    }
  }

  const unidades = datos.items.reduce((suma, item) => suma + item.cantidad, 0);
  lineas.push(`Total: ${unidades} ${unidades === 1 ? "unidad" : "unidades"}`);

  if (datos.nombre) {
    lineas.push(`Nombre: ${datos.nombre}`);
  }

  const ubicacion = [
    datos.zona ? `Zona: ${datos.zona}` : null,
    datos.ciudad ? `Ciudad: ${datos.ciudad}` : null,
  ].filter((parte): parte is string => parte !== null);
  if (ubicacion.length > 0) {
    lineas.push(ubicacion.join(" · "));
  }

  const campo = [
    datos.cultivo ? `Cultivo: ${datos.cultivo}` : null,
    datos.hectareas !== undefined
      ? `${formatearHectareas(datos.hectareas)} ha`
      : null,
  ].filter((parte): parte is string => parte !== null);
  if (campo.length > 0) {
    lineas.push(campo.join(" · "));
  }

  lineas.push("Por favor, confírmenme precio y disponibilidad.");

  return lineas.join("\n");
}
