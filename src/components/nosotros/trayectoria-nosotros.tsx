import type { EtapaTrayectoria } from "@/lib/nosotros/contenido-nosotros";
import { anchoContenedor } from "@/lib/clases-sitio";

import { LineaTiempoAnimada } from "./linea-tiempo-animada";
import estilos from "./trayectoria-nosotros.module.css";

type TrayectoriaNosotrosProps = {
  etapas: EtapaTrayectoria[];
};

/**
 * Trayectoria: solo las etapas que el texto de Grovelab describe. Lleva año únicamente
 * la fundación (el único año escrito); el resto usa rótulos sin fecha.
 * Lista ordenada real: el orden se lee igual sin estilos ni animación.
 */
export function TrayectoriaNosotros({ etapas }: TrayectoriaNosotrosProps) {
  return (
    <section className={estilos.seccion} aria-labelledby="trayectoria-titulo">
      <div className={anchoContenedor}>
        <header className={estilos.encabezado}>
          <p className={estilos.rotulo}>Trayectoria</p>
          <h2 id="trayectoria-titulo" className={estilos.titulo}>
            Del primer día a lo que viene
          </h2>
        </header>

        <LineaTiempoAnimada className={estilos.linea}>
          <span className={estilos.eje} aria-hidden="true">
            <span className={estilos.progreso} data-progreso />
          </span>

          <ol className={estilos.hitos}>
            {etapas.map((etapa) => (
              <li key={etapa.clave} className={estilos.hito} data-hito>
                <span className={estilos.punto} data-punto aria-hidden="true" />
                <div className={estilos.contenido}>
                  <p
                    className={`${estilos.marca} ${/^\d+$/.test(etapa.marca) ? estilos.marcaAnio : ""}`}
                    data-aparece
                  >
                    {etapa.marca}
                  </p>
                  <h3 className={estilos.tituloHito} data-aparece>
                    {etapa.titulo}
                  </h3>
                  <p className={estilos.texto} data-aparece>
                    {etapa.texto}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </LineaTiempoAnimada>
      </div>
    </section>
  );
}
