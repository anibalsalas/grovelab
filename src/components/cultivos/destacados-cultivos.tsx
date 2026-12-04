import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { CintaSeccion } from "@/components/layout/cinta-seccion";
import type { CultivoCatalogo } from "@/lib/cultivos/catalogo-cultivos.ts";

import estilos from "./destacados-cultivos.module.css";
import { TarjetaCultivoCatalogo } from "./tarjeta-cultivo-catalogo";

type DestacadosCultivosProps = {
  cultivos: CultivoCatalogo[];
};

/**
 * Accesos directos a los cultivos destacados (Palto, Arándano y Vid, con las fotografías que
 * entregó Grovelab, y los que se marquen como «Destacado» en el panel). Cada tarjeta enseña la
 * cantidad real de productos publicados y, según haya o no, lleva a /productos o a la consulta.
 * La entrada es un `timeline` con `stagger` disparado por ScrollTrigger (ver AparicionGsap).
 */
export function DestacadosCultivos({ cultivos }: DestacadosCultivosProps) {
  if (cultivos.length === 0) {
    return null;
  }

  return (
    <CintaSeccion tono="crema">
      <section aria-labelledby="cultivos-destacados-titulo">
        <AparicionGsap>
          <header className="max-w-prose" data-aparece>
            <p className="text-sm font-medium tracking-wide text-acento uppercase">
              Accesos directos
            </p>
            <h2
              id="cultivos-destacados-titulo"
              className="mt-1 font-titular text-h1 font-bold leading-[var(--token-interlineado-h1)] tracking-tight text-marca"
            >
              Cultivos destacados
            </h2>
            <p className="mt-2 leading-relaxed text-texto/85">
              Empieza por aquí: cada tarjeta muestra cuántos productos publicados hay para el
              cultivo.
            </p>
          </header>

          <ul className={estilos.rejilla}>
            {cultivos.map((cultivo) => (
              <TarjetaCultivoCatalogo
                key={cultivo.slug}
                cultivo={cultivo}
                variante="destacada"
                animacion="aparece"
              />
            ))}
          </ul>
        </AparicionGsap>
      </section>
    </CintaSeccion>
  );
}
