import { describe, expect, it } from "vitest";

import { conFiltro, valorDeFiltro } from "./filtros-where";

describe("filtros en línea del listado", () => {
  it("lee el valor de un campo en el formato del constructor de Payload", () => {
    const where = { and: [{ or: [{ categoria: { equals: "3" } }] }] };
    expect(valorDeFiltro(where, "categoria")).toBe("3");
    expect(valorDeFiltro(where, "_status")).toBe("");
    expect(valorDeFiltro(undefined, "categoria")).toBe("");
  });

  it("agrega una condición a un filtro vacío", () => {
    expect(conFiltro({}, "_status", "published")).toEqual({
      and: [{ or: [{ _status: { equals: "published" } }] }],
    });
  });

  it("reemplaza el valor del mismo campo sin tocar los otros", () => {
    const inicial = conFiltro(conFiltro({}, "categoria", "1"), "_status", "draft");
    const nuevo = conFiltro(inicial, "categoria", "2");
    expect(valorDeFiltro(nuevo, "categoria")).toBe("2");
    expect(valorDeFiltro(nuevo, "_status")).toBe("draft");
  });

  it("quitar un filtro deja los demás, y si no queda ninguno devuelve vacío", () => {
    const inicial = conFiltro(conFiltro({}, "categoria", "1"), "_status", "draft");
    const sinCategoria = conFiltro(inicial, "categoria", "");
    expect(valorDeFiltro(sinCategoria, "categoria")).toBe("");
    expect(valorDeFiltro(sinCategoria, "_status")).toBe("draft");
    expect(conFiltro(sinCategoria, "_status", "")).toEqual({});
  });

  it("conserva condiciones ajenas del constructor nativo", () => {
    const ajena = { and: [{ or: [{ nombre: { like: "Ko" } }] }] };
    const resultado = conFiltro(ajena, "categoria", "5");
    expect(JSON.stringify(resultado)).toContain('"nombre":{"like":"Ko"}');
    expect(valorDeFiltro(resultado, "categoria")).toBe("5");
  });
});
