import { cache } from "react";

import {
  obtenerRecursosNosotros,
  type FotoNosotros,
} from "@/lib/nosotros/obtener-recursos-nosotros";

export type FotoServicio = FotoNosotros;

/**
 * Fotos de cultivo ya cargadas en el panel (las mismas de /cultivos). Ilustran el agro:
 * no se presentan como instalaciones, operaciones ni equipo de Grovelab. Reutiliza la
 * consulta de Nosotros, que ya se guarda por petición.
 */
export const obtenerFotosServicios = cache(async (): Promise<FotoServicio[]> => {
  const { fotos } = await obtenerRecursosNosotros();
  return fotos;
});
