import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { anchoContenedor } from "@/lib/clases-sitio";

import estilos from "./cifras-nosotros.module.css";
import { ContadorAnimado } from "./contador-animado";

export type CifraNosotros = {
  /** Cifra numérica (se anima) o texto (se muestra tal cual). */
  valor: number | string;
  prefijo?: string;
  etiqueta: string;
};

type CifrasNosotrosProps = {
  cifras: CifraNosotros[];
};

/**
 * Franja de indicadores. Solo recibe cifras con respaldo: años calculados desde la
 * fundación, líneas nombradas en los textos y certificaciones confirmadas en el panel.
 * Lista de definiciones: cada cifra queda asociada a su etiqueta para lectores de pantalla.
 */
export function CifrasNosotros({ cifras }: CifrasNosotrosProps) {
  return (
    <section className={estilos.seccion} aria-labelledby="cifras-titulo">
      <div className={anchoContenedor}>
        <h2 id="cifras-titulo" className={estilos.titulo}>
          Grovelab en cifras
        </h2>
        <AparicionGsap>
          <dl className={estilos.lista}>
            {cifras.map((cifra) => (
              <div key={cifra.etiqueta} className={estilos.cifra} data-aparece>
                <dt className={estilos.etiqueta}>{cifra.etiqueta}</dt>
                <dd className={estilos.valor}>
                  {cifra.prefijo ? <span className={estilos.prefijo}>{cifra.prefijo}</span> : null}
                  {typeof cifra.valor === "number" ? (
                    <ContadorAnimado valor={cifra.valor} />
                  ) : (
                    cifra.valor
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </AparicionGsap>
      </div>
    </section>
  );
}
