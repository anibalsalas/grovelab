import type { Payload } from "payload";
import { cache } from "react";

/**
 * Carga de fotos para las celdas del listado, en una sola consulta por vista.
 * Cada celda del listado es un componente aparte: sin esto, 10 filas harían 10 consultas.
 * Las peticiones que llegan en el mismo ciclo se juntan en un `find ... in [ids]`
 * (estado por petición con `cache` de React); si alguna llega tarde, se pide sola.
 */

export type MedioListado = {
  id: number;
  url?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
};

// `url` se calcula a partir de `filename`: sin pedirlo también, llega nulo.
const SELECCION = { url: true, filename: true, alt: true, width: true, height: true } as const;

const estadoDelLote = cache(() => ({
  ids: new Set<number>(),
  resultado: null as Promise<Map<number, MedioListado>> | null,
}));

export async function cargarMedio(payload: Payload, id: number): Promise<MedioListado | undefined> {
  const estado = estadoDelLote();
  estado.ids.add(id);
  estado.resultado ??= Promise.resolve().then(async () => {
    const { docs } = await payload.find({
      collection: "medios",
      where: { id: { in: [...estado.ids] } },
      depth: 0,
      pagination: false,
      select: SELECCION,
      overrideAccess: false,
    });
    return new Map(docs.map((doc) => [doc.id, doc as MedioListado]));
  });
  const mapa = await estado.resultado;
  const encontrado = mapa.get(id);
  if (encontrado) {
    return encontrado;
  }
  try {
    return (await payload.findByID({
      collection: "medios",
      id,
      depth: 0,
      select: SELECCION,
      overrideAccess: false,
    })) as MedioListado;
  } catch {
    return undefined;
  }
}
