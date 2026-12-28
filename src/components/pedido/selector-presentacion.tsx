import { useId } from "react";

import estilos from "./selector-presentacion.module.css";

type SelectorPresentacionProps = {
  /** Producto al que pertenecen, para el nombre accesible del grupo. */
  producto: string;
  opciones: readonly string[];
  valor: string | null;
  onCambiar: (presentacion: string) => void;
};

/**
 * Presentaciones como grupo de radios con aspecto de chip. El radio real queda en el
 * flujo (operable con teclado y lector de pantalla) y el texto visible es decorativo.
 */
export function SelectorPresentacion({
  producto,
  opciones,
  valor,
  onCambiar,
}: SelectorPresentacionProps) {
  const nombreGrupo = useId();

  return (
    <fieldset className={estilos.grupo}>
      <legend className={estilos.leyenda}>
        Presentación<span className="sr-only"> de {producto}</span>
      </legend>
      <ul className={estilos.opciones}>
        {opciones.map((opcion) => (
          <li key={opcion} className={estilos.opcion}>
            <input
              type="radio"
              name={nombreGrupo}
              value={opcion}
              checked={valor === opcion}
              onChange={() => onCambiar(opcion)}
              aria-label={opcion}
            />
            <span className={estilos.chip} aria-hidden="true">
              {opcion}
            </span>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
