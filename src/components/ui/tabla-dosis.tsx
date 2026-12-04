"use client";

import { useId, useState } from "react";

import { normalizarTexto } from "@/lib/catalogo-productos.ts";
import ficha from "@/styles/ficha-producto.module.css";

export type FilaDosis = {
  id?: string | null;
  cultivo: string;
  plaga: string;
  dosis: string;
  nota: string;
};

type TablaDosisProps = {
  filas: FilaDosis[];
  tituloId?: string;
  /** Dentro de pestañas el título lo da la pestaña. */
  conTitulo?: boolean;
};

/** Tabla HTML real de dosis, con buscador por cultivo. Todos los datos están en el HTML inicial. */
export function TablaDosis({
  filas,
  tituloId = "tabla-dosis",
  conTitulo = true,
}: TablaDosisProps) {
  const idBusqueda = useId();
  const [busqueda, setBusqueda] = useState("");

  if (filas.length === 0) {
    return null;
  }

  const terminos = normalizarTexto(busqueda).split(" ").filter(Boolean);
  const visibles =
    terminos.length === 0
      ? filas
      : filas.filter((fila) => {
          const cultivo = normalizarTexto(fila.cultivo);
          return terminos.every((termino) => cultivo.includes(termino));
        });
  const buscando = terminos.length > 0;

  return (
    <section
      aria-labelledby={conTitulo ? tituloId : undefined}
      aria-label={conTitulo ? undefined : "Dosis recomendadas"}
    >
      {conTitulo ? (
        <h2 id={tituloId} className="font-titular text-xl text-marca">
          Dosis recomendadas
        </h2>
      ) : null}

      <div className={ficha.busquedaDosis}>
        <label htmlFor={idBusqueda} className={ficha.etiquetaBusqueda}>
          Buscar por cultivo
        </label>
        <div className={ficha.campoBusqueda}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="10.5" cy="10.5" r="6" />
            <path d="M15 15l5 5" />
          </svg>
          <input
            id={idBusqueda}
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej.: palta, uva, arándano"
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
        <p role="status" aria-live="polite" className={ficha.resultadosDosis}>
          {buscando
            ? visibles.length === 0
              ? "Sin resultados para ese cultivo"
              : `${visibles.length} de ${filas.length} dosis`
            : `${filas.length} dosis`}
        </p>
      </div>

      {visibles.length === 0 ? (
        <div className={ficha.sinResultadosDosis}>
          <p>
            No hay dosis registradas para «{busqueda.trim()}». Revisa la
            escritura o consulta con un asesor.
          </p>
          <button
            type="button"
            className={ficha.limpiarBusqueda}
            onClick={() => setBusqueda("")}
          >
            Ver todas las dosis
          </button>
        </div>
      ) : (
        // Región con foco: en pantallas angostas la tabla se desplaza por dentro y se
        // puede recorrer con el teclado.
        <div
          className={ficha.tablaDosisContenedor}
          role="region"
          aria-label="Tabla de dosis recomendadas, desplazable"
          tabIndex={0}
        >
          <table className={`tabla-dosis ${ficha.tablaDosis}`}>
            <caption className="sr-only">
              Dosis recomendadas por cultivo y plaga
            </caption>
            <thead>
              <tr>
                <th scope="col">Cultivo</th>
                <th scope="col">Plaga</th>
                <th scope="col">Dosis</th>
                <th scope="col">Nota</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((fila) => (
                <tr key={fila.id ?? `${fila.cultivo}-${fila.plaga}-${fila.dosis}`}>
                  <th scope="row">{fila.cultivo}</th>
                  <td>{fila.plaga}</td>
                  <td>{fila.dosis}</td>
                  <td>{fila.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
