import { describe, expect, it } from "vitest";

import {
  condicionTipoMedio,
  formatoTamano,
  hayFiltrosActivos,
  idDeRelacion,
  idImagenPrincipal,
  textoApoyo,
  textoEncontrados,
  textosEstadoVacio,
  tipoDeMedio,
} from "./listados";

describe("textos de los listados", () => {
  it("cuenta con singular y plural", () => {
    expect(textoEncontrados(0, ["cultivo encontrado", "cultivos encontrados"])).toBe("Sin resultados");
    expect(textoEncontrados(1, ["cultivo encontrado", "cultivos encontrados"])).toBe("1 cultivo encontrado");
    expect(textoEncontrados(47, ["cultivo encontrado", "cultivos encontrados"])).toBe("47 cultivos encontrados");
  });

  it("da el tamaño de un archivo en palabras y no inventa uno si falta", () => {
    expect(formatoTamano(512)).toBe("512 B");
    expect(formatoTamano(850 * 1024)).toBe("850 KB");
    expect(formatoTamano(1.5 * 1024 * 1024)).toMatch(/^1[.,]5 MB$/);
    for (const raro of [undefined, null, "10", -1, Number.NaN]) {
      expect(formatoTamano(raro)).toBe("—");
    }
  });

  it("une una lista de objetos para la línea de apoyo (cobertura de una zona)", () => {
    expect(textoApoyo("  Hola ")).toBe("Hola");
    expect(textoApoyo([{ lugar: "Lima" }, { lugar: " Ica " }, { lugar: "" }, null, { otro: 1 }], "lugar")).toBe("Lima, Ica");
    expect(textoApoyo([{ lugar: "Lima" }])).toBe("");
    expect(textoApoyo(undefined, "lugar")).toBe("");
  });

  it("clasifica el tipo de archivo de un medio", () => {
    expect(tipoDeMedio("image/webp")).toBe("Imagen");
    expect(tipoDeMedio("application/pdf")).toBe("PDF");
    expect(tipoDeMedio("text/plain")).toBe("Otro");
    expect(tipoDeMedio(undefined)).toBe("—");
  });

  it("traduce el selector de tipo a una condición sobre mimeType", () => {
    expect(condicionTipoMedio("imagen")).toEqual({ operador: "like", valor: "image/" });
    expect(condicionTipoMedio("pdf")).toEqual({ operador: "equals", valor: "application/pdf" });
  });
});

describe("relaciones en el listado", () => {
  it("lee el id venga como número o como objeto", () => {
    expect(idDeRelacion(7)).toBe(7);
    expect(idDeRelacion({ id: 9, url: "/x" })).toBe(9);
    for (const raro of [undefined, null, "7", {}, { id: "no" }, Number.NaN]) {
      expect(idDeRelacion(raro)).toBeUndefined();
    }
  });
});

describe("estado vacío de los listados", () => {
  const base = { plural: "noticias", tituloVacio: "Aún no hay noticias", ayudaVacia: "Crea la primera." };

  it("no cuenta como filtro lo que queda al limpiar", () => {
    for (const nada of [undefined, null, {}, { and: [] }, { and: [{ or: [] }] }, { and: [{ or: [{ _status: {} }] }] }, "x", []]) {
      expect(hayFiltrosActivos(nada)).toBe(false);
    }
    expect(hayFiltrosActivos({ and: [{ or: [{ _status: { equals: "draft" } }] }] })).toBe(true);
    expect(hayFiltrosActivos({ _status: { equals: "draft" } })).toBe(true);
  });

  it("sin búsqueda ni filtros usa el texto propio del módulo", () => {
    expect(textosEstadoVacio({ ...base, hayBusqueda: false, hayFiltros: false })).toEqual({
      modo: "vacio",
      titulo: "Aún no hay noticias",
      descripcion: "Crea la primera.",
    });
  });

  it("con búsqueda, con filtros o con ambos propone cómo salir y nunca dice que no existen", () => {
    const solaBusqueda = textosEstadoVacio({ ...base, hayBusqueda: true, hayFiltros: false });
    const soloFiltros = textosEstadoVacio({ ...base, hayBusqueda: false, hayFiltros: true });
    const ambos = textosEstadoVacio({ ...base, hayBusqueda: true, hayFiltros: true });
    for (const textos of [solaBusqueda, soloFiltros, ambos]) {
      expect(textos.modo).toBe("filtrado");
      expect(textos.titulo).toContain("noticias");
      expect(textos.titulo).not.toContain("Aún no hay");
    }
    expect(solaBusqueda.titulo).toContain("búsqueda");
    expect(soloFiltros.titulo).toContain("filtros");
    expect(ambos.titulo).toContain("búsqueda");
    expect(ambos.titulo).toContain("filtros");
  });
});

describe("imagen principal de un formulario", () => {
  it("toma la primera de una galería o la única de un campo simple, venga como venga", () => {
    expect(idImagenPrincipal([7, 8])).toBe("7");
    expect(idImagenPrincipal(["12"])).toBe("12");
    expect(idImagenPrincipal([{ id: 5 }, { id: 6 }])).toBe("5");
    expect(idImagenPrincipal(9)).toBe("9");
    expect(idImagenPrincipal({ id: 4, alt: "x" })).toBe("4");
  });

  it("no inventa nada si el campo está vacío o es raro", () => {
    for (const nada of [undefined, null, "", [], [null], [{}], {}, { id: "" }, { id: null }, true]) {
      expect(idImagenPrincipal(nada)).toBeUndefined();
    }
  });
});
