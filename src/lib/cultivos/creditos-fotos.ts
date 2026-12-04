import manifiesto from "../../content/licencias-imagenes-cultivos.json" with { type: "json" };

import type { CreditoFoto } from "./catalogo-cultivos.ts";

type EntradaManifiesto = {
  cultivoSlug: string;
  autor: string;
  licencia: string;
  urlLicencia: string;
  urlPagina: string;
  usoComercial: boolean;
  atribucion: { requerida: boolean };
  estadoVerificacion: string;
};

const VERIFICADA = "verificada";

/**
 * Créditos de las fotografías de terceros, tomados del manifiesto de licencias
 * (src/content/licencias-imagenes-cultivos.json). Solo cuentan las entradas con la
 * licencia verificada y uso comercial permitido; las fotos entregadas por Grovelab no
 * están en el manifiesto y por eso no llevan crédito.
 */
export function creditosPorCultivo(): Map<string, CreditoFoto> {
  const mapa = new Map<string, CreditoFoto>();
  for (const entrada of manifiesto.imagenes as EntradaManifiesto[]) {
    if (entrada.estadoVerificacion !== VERIFICADA || !entrada.usoComercial) {
      continue;
    }
    mapa.set(entrada.cultivoSlug, {
      autor: entrada.autor,
      licencia: entrada.licencia,
      urlLicencia: entrada.urlLicencia,
      urlPagina: entrada.urlPagina,
      requiereAtribucion: entrada.atribucion.requerida,
    });
  }
  return mapa;
}
