import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import { EncabezadoSeccion } from "@/components/encabezado-seccion";
import { BotonEnlace } from "@/components/ui/boton-enlace";
import type { ImagenTarjeta } from "@/components/ui/tarjeta-producto";

import estilos from "./soluciones-portada.module.css";
import { TarjetaSolucion, type AccesoSolucion } from "./tarjeta-solucion";

export type SolucionPortada = {
  slug: string;
  nombre: string;
  categoria?: string | null;
  resumen?: string | null;
  imagen?: ImagenTarjeta | null;
  acceso: AccesoSolucion;
};

type SolucionesPortadaProps = {
  soluciones: readonly SolucionPortada[];
};

/**
 * «Nuestras soluciones»: los productos destacados en el panel, listos para armar el pedido
 * desde Inicio. Sustituye al buscador y a «Productos destacados» (una sola sección de
 * productos en la portada). Sin productos destacados no se muestra.
 */
export function SolucionesPortada({ soluciones }: SolucionesPortadaProps) {
  if (soluciones.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="soluciones-titulo">
      <AparicionGsap>
        <div data-aparece>
          <EncabezadoSeccion
            id="soluciones-titulo"
            destacado="Nuestras soluciones"
            titulo="Soluciones que potencian tus cultivos"
            descripcion="Explora nuestros productos y prepara tu pedido de manera rápida y sencilla."
          />
        </div>

        <ul className={estilos.rejilla} data-cantidad={soluciones.length}>
          {soluciones.map((solucion) => (
            <li key={solucion.slug} className={estilos.elemento} data-aparece>
              <TarjetaSolucion {...solucion} />
            </li>
          ))}
        </ul>

        <div className={estilos.pie} data-aparece>
          <BotonEnlace href="/productos" variante="secundario">
            Ver catálogo completo
          </BotonEnlace>
        </div>
      </AparicionGsap>
    </section>
  );
}
