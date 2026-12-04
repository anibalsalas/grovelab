import { anchoContenedor } from "@/lib/clases-sitio";
import type { CultivoCatalogo } from "@/lib/cultivos/catalogo-cultivos.ts";

import estilos from "./creditos-fotos.module.css";

type CreditosFotosProps = {
  cultivos: CultivoCatalogo[];
};

/**
 * Créditos de las fotografías de terceros (licencias que exigen atribución, como CC BY, y las
 * de dominio público o CC0, que se acreditan por transparencia). Va plegado para no restar
 * protagonismo al catálogo y sigue siendo texto real en el HTML. Si ninguna foto es de
 * terceros, no se muestra.
 */
export function CreditosFotos({ cultivos }: CreditosFotosProps) {
  const conCredito = cultivos
    .filter((cultivo) => cultivo.credito !== null)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  if (conCredito.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="creditos-fotos-titulo" className={`${anchoContenedor} ${estilos.seccion}`}>
      <details className={estilos.detalle}>
        <summary className={estilos.resumen}>
          <span id="creditos-fotos-titulo">Créditos de las fotografías</span>
        </summary>
        <p className={estilos.intro}>
          Las fotografías de Palto, Arándano y Vid son de Grovelab. Las demás provienen de
          Wikimedia Commons, con licencias que permiten el uso comercial; se recortaron y se
          convirtieron a WebP.
        </p>
        <ul className={estilos.lista}>
          {conCredito.map(({ slug, nombre, credito }) =>
            credito ? (
              <li key={slug}>
                <strong>{nombre}:</strong> {credito.autor}.{" "}
                <a href={credito.urlLicencia} target="_blank" rel="noopener noreferrer">
                  {credito.licencia}
                </a>
                {" · "}
                <a href={credito.urlPagina} target="_blank" rel="noopener noreferrer">
                  Fuente
                </a>
              </li>
            ) : null,
          )}
        </ul>
      </details>
    </section>
  );
}
