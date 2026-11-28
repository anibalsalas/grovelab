import Link from "next/link";

import { EncabezadoSeccion } from "@/components/ui/encabezado-seccion";
import { BotonEnlace } from "@/components/ui/boton-enlace";
import type { BuscarQuery } from "@/lib/buscar-query.ts";

import estilos from "./formulario-buscador.module.css";

type Opcion = {
  slug: string;
  nombre: string;
};

type FormularioBuscadorProps = {
  accion?: string;
  titulo?: string;
  /** En false solo se muestra el formulario (p. ej. cuando la página ya tiene H1). */
  mostrarIntro?: boolean;
  valoresIniciales?: BuscarQuery;
  /** Solo si hay cultivos publicados; si no, «Ver cultivos» llevaría a una página vacía. */
  mostrarEnlaceCultivos?: boolean;
  cultivos: Opcion[];
  plagas: Opcion[];
  categorias: Opcion[];
};

type SelectorProps = {
  nombre: string;
  etiqueta: string;
  valorInicial?: string;
  opcionTodas: string;
  opciones: Opcion[];
};

function Selector({
  nombre,
  etiqueta,
  valorInicial,
  opcionTodas,
  opciones,
}: SelectorProps) {
  return (
    <label className={estilos.campo}>
      <span className={estilos.etiqueta}>{etiqueta}</span>
      <select
        name={nombre}
        defaultValue={valorInicial ?? ""}
        className={estilos.control}
      >
        <option value="">{opcionTodas}</option>
        {opciones.map((opcion) => (
          <option key={opcion.slug} value={opcion.slug}>
            {opcion.nombre}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Buscador del catálogo. Composición en dos tiempos: a la izquierda el encabezado,
 * a la derecha el panel con los filtros. La lógica no cambia: envía por GET a
 * `accion` con `q`, `cultivo`, `plaga` y `categoria`, y funciona sin JavaScript.
 * Los elementos con `data-aparece` los anima, si corresponde, el contenedor padre.
 */
export function FormularioBuscador({
  accion = "/productos",
  titulo = "Buscar productos",
  mostrarIntro = true,
  valoresIniciales,
  mostrarEnlaceCultivos = false,
  cultivos,
  plagas,
  categorias,
}: FormularioBuscadorProps) {
  const hayFiltros = Boolean(
    valoresIniciales?.q ||
      valoresIniciales?.cultivo ||
      valoresIniciales?.plaga ||
      valoresIniciales?.categoria,
  );

  return (
    <div
      className={`${estilos.composicion} ${mostrarIntro ? "" : estilos.sinIntro}`.trim()}
    >
      <div className={estilos.intro} data-aparece>
        {mostrarIntro ? (
          <>
            <EncabezadoSeccion
              id="buscador-titulo"
              destacado="Catálogo"
              titulo={titulo}
              descripcion="Filtra por cultivo, plaga, categoría o palabra clave."
            />
            <svg
              className={estilos.motivo}
              viewBox="0 0 120 120"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="50" cy="50" r="34" />
              <path d="M75 75 L104 104" />
              <path d="M104 104 C94 100 90 92 92 84 C100 86 106 94 104 104Z" />
            </svg>
          </>
        ) : (
          <h2 id="buscador-titulo" className="sr-only">
            {titulo}
          </h2>
        )}
      </div>

      <form
        action={accion}
        method="get"
        className={estilos.panel}
        data-aparece
      >
        <label className={`${estilos.campo} ${estilos.campoAncho}`}>
          <span className={estilos.etiqueta}>Palabra clave</span>
          <span className={estilos.envoltura}>
            <svg
              className={estilos.icono}
              viewBox="0 0 20 20"
              aria-hidden="true"
              focusable="false"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="M13.5 13.5 18 18" />
            </svg>
            <input
              type="search"
              name="q"
              defaultValue={valoresIniciales?.q ?? ""}
              maxLength={200}
              className={`${estilos.control} ${estilos.controlConIcono}`}
              placeholder="Nombre o uso del producto"
            />
          </span>
        </label>

        <Selector
          nombre="cultivo"
          etiqueta="Cultivo"
          valorInicial={valoresIniciales?.cultivo}
          opcionTodas="Todos"
          opciones={cultivos}
        />
        <Selector
          nombre="plaga"
          etiqueta="Plaga"
          valorInicial={valoresIniciales?.plaga}
          opcionTodas="Todas"
          opciones={plagas}
        />
        <Selector
          nombre="categoria"
          etiqueta="Categoría"
          valorInicial={valoresIniciales?.categoria}
          opcionTodas="Todas"
          opciones={categorias}
        />

        <div className={estilos.acciones}>
          <BotonEnlace
            type="submit"
            variante="primario"
            className={estilos.enviar}
          >
            Buscar
            <svg
              className={estilos.flecha}
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </BotonEnlace>
          {mostrarEnlaceCultivos ? (
            <Link href="/cultivos" className={estilos.enlace}>
              Ver cultivos
            </Link>
          ) : null}
          {hayFiltros ? (
            <Link href={accion} className={estilos.enlace}>
              Quitar filtros
            </Link>
          ) : null}
        </div>
      </form>
    </div>
  );
}
