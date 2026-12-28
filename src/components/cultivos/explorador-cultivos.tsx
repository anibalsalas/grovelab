"use client";

import Link from "next/link";
import {
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { normalizarTexto } from "@/lib/catalogo-productos.ts";
import {
  FILTROS_CULTIVOS,
  filtrarCultivos,
  sugerirCultivos,
  textoResultados,
  type CultivoCatalogo,
  type FiltroCultivos,
} from "@/lib/cultivos/catalogo-cultivos.ts";
import {
  gsap,
  MOVIMIENTO_NORMAL,
  movimiento,
  prepararAparicion,
  ScrollTrigger,
  useGSAP,
} from "@/lib/gsap/registro";

import estilos from "./explorador-cultivos.module.css";
import { IconoCerrar, IconoChat, IconoLupa } from "./iconos-cultivos";
import { TarjetaCultivoCatalogo } from "./tarjeta-cultivo-catalogo";

type ExploradorCultivosProps = {
  cultivos: CultivoCatalogo[];
  /** Enlace `wa.me` genérico; `null` si el número de WhatsApp no está configurado. */
  enlaceGeneral: string | null;
};

/**
 * Catálogo completo de cultivos con búsqueda en vivo, autocompletado y filtros. Todo se resuelve
 * en el navegador sobre los registros que ya llegaron (decenas, no miles): no hay peticiones por
 * tecla. El HTML inicial trae todas las tarjetas, así que el contenido existe sin JavaScript.
 *
 * El autocompletado sigue el patrón «combobox con lista» de WAI-ARIA: el foco se queda en el
 * campo y la opción activa se anuncia con `aria-activedescendant`.
 */
export function ExploradorCultivos({ cultivos, enlaceGeneral }: ExploradorCultivosProps) {
  const idBase = useId();
  const idLista = `${idBase}-sugerencias`;
  const campo = useRef<HTMLInputElement>(null);
  const rejilla = useRef<HTMLUListElement>(null);
  const primeraAnimacion = useRef(true);

  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState<FiltroCultivos>("todos");
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(-1);

  const resultados = useMemo(() => filtrarCultivos(cultivos, q, filtro), [cultivos, q, filtro]);
  const sugerencias = useMemo(() => sugerirCultivos(cultivos, q), [cultivos, q]);
  const conteos = useMemo(
    () =>
      Object.fromEntries(
        FILTROS_CULTIVOS.map(({ valor }) => [valor, filtrarCultivos(cultivos, "", valor).length]),
      ) as Record<FiltroCultivos, number>,
    [cultivos],
  );

  // No se ofrece una sugerencia que ya es exactamente lo escrito.
  const listaVisible =
    abierto &&
    sugerencias.length > 0 &&
    !(sugerencias.length === 1 && normalizarTexto(sugerencias[0]?.nombre ?? "") === normalizarTexto(q));

  const claveResultados = resultados.map((cultivo) => cultivo.slug).join("|");

  function cambiarTexto(texto: string) {
    setQ(texto);
    setAbierto(true);
    setActiva(-1);
  }

  function elegir(cultivo: CultivoCatalogo) {
    setQ(cultivo.nombre);
    setAbierto(false);
    setActiva(-1);
  }

  function limpiar() {
    setQ("");
    setAbierto(false);
    setActiva(-1);
    campo.current?.focus();
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const sugerida = listaVisible ? sugerencias[activa] : undefined;
    if (sugerida) {
      elegir(sugerida);
      return;
    }
    setAbierto(false);
    // En pantallas táctiles se cierra el teclado para ver los resultados.
    if (window.matchMedia("(pointer: coarse)").matches) {
      campo.current?.blur();
    }
  }

  function teclado(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
      if (sugerencias.length === 0) {
        return;
      }
      evento.preventDefault();
      setAbierto(true);
      const paso = evento.key === "ArrowDown" ? 1 : -1;
      setActiva((actual) => (actual + paso + sugerencias.length) % sugerencias.length);
    } else if (evento.key === "Escape" && listaVisible) {
      evento.preventDefault();
      setAbierto(false);
      setActiva(-1);
    }
  }

  function perderFoco(evento: FocusEvent<HTMLDivElement>) {
    if (!evento.currentTarget.contains(evento.relatedTarget)) {
      setAbierto(false);
      setActiva(-1);
    }
  }

  // Aparición progresiva: solo se anima lo que entra en pantalla, en lotes y con transform +
  // opacity. Al cambiar el resultado se repite de forma más corta, sin retrasar la búsqueda.
  useGSAP(
    () => {
      const lista = rejilla.current;
      if (!lista) {
        return;
      }
      const inicial = primeraAnimacion.current;
      primeraAnimacion.current = false;

      const mm = gsap.matchMedia();
      mm.add(MOVIMIENTO_NORMAL, () => {
        const tarjetas = gsap.utils.toArray<HTMLElement>("[data-tarjeta]", lista);
        if (tarjetas.length === 0) {
          return;
        }
        prepararAparicion(lista, tarjetas, { autoAlpha: 0, y: inicial ? 26 : 10 });
        ScrollTrigger.batch(tarjetas, {
          start: "top 94%",
          once: true,
          onEnter: (lote) =>
            gsap.to(lote, {
              autoAlpha: 1,
              y: 0,
              duration: inicial ? 0.6 : 0.3,
              ease: movimiento.curva,
              stagger: inicial ? 0.06 : 0.025,
              overwrite: true,
              clearProps: "transform,opacity,visibility",
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: rejilla, dependencies: [claveResultados], revertOnUpdate: true },
  );

  const hayBusqueda = q.trim() !== "";

  return (
    <div className={estilos.explorador}>
      <form role="search" onSubmit={enviar} className={estilos.busqueda}>
        <div className={estilos.combo} onBlur={perderFoco}>
          <label htmlFor={`${idBase}-q`} className="sr-only">
            Buscar un cultivo
          </label>
          <div className={estilos.campoCaja}>
            <input
              ref={campo}
              id={`${idBase}-q`}
              type="search"
              role="combobox"
              aria-expanded={listaVisible}
              aria-controls={idLista}
              aria-autocomplete="list"
              aria-activedescendant={
                listaVisible && activa >= 0 ? `${idBase}-op-${activa}` : undefined
              }
              value={q}
              onChange={(evento) => cambiarTexto(evento.target.value)}
              onKeyDown={teclado}
              onFocus={() => setAbierto(true)}
              maxLength={80}
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Busca tu cultivo: palto, vid, café…"
              className={estilos.entrada}
            />
            {hayBusqueda ? (
              <button
                type="button"
                className={estilos.borrar}
                onClick={limpiar}
                aria-label="Borrar búsqueda"
              >
                <IconoCerrar />
              </button>
            ) : null}
            <button type="submit" className={estilos.lupa} aria-label="Buscar">
              <IconoLupa />
            </button>
          </div>

          <ul
            id={idLista}
            role="listbox"
            aria-label="Cultivos sugeridos"
            className={estilos.sugerencias}
            hidden={!listaVisible}
          >
            {listaVisible
              ? sugerencias.map((cultivo, indice) => (
                  <li
                    key={cultivo.slug}
                    id={`${idBase}-op-${indice}`}
                    role="option"
                    aria-selected={indice === activa}
                    className={estilos.opcion}
                    // El foco no debe salir del campo antes de registrar el clic.
                    onMouseDown={(evento) => evento.preventDefault()}
                    onClick={() => elegir(cultivo)}
                  >
                    {cultivo.nombre}
                  </li>
                ))
              : null}
          </ul>
        </div>
      </form>

      <div className={estilos.barra}>
        <div role="group" aria-label="Filtrar cultivos" className={estilos.filtros}>
          {FILTROS_CULTIVOS.map(({ valor, etiqueta }) => (
            <button
              key={valor}
              type="button"
              className={estilos.filtro}
              aria-pressed={filtro === valor}
              onClick={() => setFiltro(valor)}
            >
              {etiqueta}
              <span className={estilos.cifra}>{conteos[valor]}</span>
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite" className={estilos.contador}>
          {textoResultados(resultados.length)}
          {resultados.length > 0 ? <span className={estilos.orden}> · orden alfabético</span> : null}
        </p>
      </div>

      {resultados.length > 0 ? (
        <ul ref={rejilla} className={estilos.rejilla}>
          {resultados.map((cultivo) => (
            <TarjetaCultivoCatalogo key={cultivo.slug} cultivo={cultivo} />
          ))}
        </ul>
      ) : (
        <div className={estilos.vacio}>
          <h3 className="font-titular text-h3 font-semibold text-marca">
            {hayBusqueda ? `No encontramos cultivos con «${q.trim()}»` : "No hay cultivos en este filtro"}
          </h3>
          <p className="mt-2 leading-relaxed">
            Revisa la ortografía o prueba con otro nombre. Si tu cultivo no aparece, escríbenos y
            te orientamos.
          </p>
          <div className={estilos.accionesVacio}>
            <button
              type="button"
              className={estilos.secundario}
              onClick={() => {
                setQ("");
                setFiltro("todos");
              }}
            >
              Mostrar todos los cultivos
            </button>
            {enlaceGeneral ? (
              <a
                href={enlaceGeneral}
                className={estilos.principal}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconoChat className={estilos.icono} />
                Consultar con un especialista
                <span className="sr-only"> (se abre WhatsApp en una pestaña nueva)</span>
              </a>
            ) : (
              <Link href="/contacto" className={estilos.principal}>
                Ir a Contacto
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
