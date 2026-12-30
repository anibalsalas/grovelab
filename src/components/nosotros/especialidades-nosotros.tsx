import Link from "next/link";

import { AparicionGsap } from "@/components/animacion/aparicion-gsap";
import type { EspecialidadNosotros } from "@/lib/nosotros/contenido-nosotros";
import { anchoContenedor } from "@/lib/clases-sitio";

import estilos from "./especialidades-nosotros.module.css";
import { IconoNosotros, type NombreIcono } from "./icono-nosotros";

type EspecialidadesNosotrosProps = {
  especialidades: EspecialidadNosotros[];
};

const iconos: Record<EspecialidadNosotros["clave"], NombreIcono> = {
  nutricion: "gota",
  bioestimulacion: "brote",
  proteccion: "escudo",
};

/**
 * Líneas de especialización nombradas en los textos de Grovelab, como filas editoriales
 * numeradas (no tarjetas). Bajo cada línea, las categorías reales del catálogo que le
 * corresponden, cada una enlazada al catálogo ya filtrado.
 */
export function EspecialidadesNosotros({ especialidades }: EspecialidadesNosotrosProps) {
  return (
    <section className={estilos.seccion} aria-labelledby="especialidades-titulo">
      <div className={`${anchoContenedor} ${estilos.rejilla}`}>
        <header className={estilos.encabezado}>
          <p className={estilos.rotulo}>Especialización agrícola</p>
          <h2 id="especialidades-titulo" className={estilos.titulo}>
            Soluciones para cada etapa del cultivo
          </h2>
          <div className={estilos.acciones}>
            <Link href="/productos" className={estilos.enlace}>
              Ver catálogo
              <IconoNosotros nombre="flecha" className={estilos.flecha} />
            </Link>
            <Link href="/servicios" className={estilos.enlace}>
              Ver servicios
              <IconoNosotros nombre="flecha" className={estilos.flecha} />
            </Link>
          </div>
        </header>

        <AparicionGsap>
          <ol className={estilos.lista}>
            {especialidades.map((linea, indice) => (
              <li key={linea.clave} className={estilos.fila} data-aparece>
                <span className={estilos.numero} aria-hidden="true">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                <span className={estilos.icono}>
                  <IconoNosotros nombre={iconos[linea.clave]} className={estilos.iconoSvg} />
                </span>
                <div className={estilos.cuerpo}>
                  <h3 className={estilos.nombre}>
                    <Link href={linea.href} className={estilos.nombreEnlace}>
                      {linea.nombre}
                    </Link>
                  </h3>
                  {linea.categorias.length > 0 ? (
                    <ul className={estilos.categorias} aria-label={`Categorías de ${linea.nombre}`}>
                      {linea.categorias.map((categoria) => (
                        <li key={categoria.slug}>
                          <Link
                            href={`/productos?categoria=${encodeURIComponent(categoria.slug)}`}
                            className={estilos.categoria}
                          >
                            {categoria.nombre}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <IconoNosotros nombre="flecha" className={estilos.flechaFila} />
              </li>
            ))}
          </ol>
        </AparicionGsap>
      </div>
    </section>
  );
}
