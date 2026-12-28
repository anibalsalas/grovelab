import { describe, expect, it } from "vitest";

import { componerIndicadores } from "./indicadores-servicios";

const hoy = new Date("2026-12-01T12:00:00-05:00");

describe("componerIndicadores", () => {
  it("calcula los años desde el año de fundación escrito y suma certificaciones confirmadas", () => {
    const indicadores = componerIndicadores({
      bloquesNosotros: [{ titulo: "Historia", cuerpo: "Grovelab fue fundada en 2010 por el Ing. Juan Pérez." }],
      certificaciones: [{ etiqueta: "Registro", valor: "ABC-1" }],
      hoy,
    });
    expect(indicadores).toEqual([
      { valor: 15, prefijo: "Más de", etiqueta: "años de trayectoria en el agro" },
      { valor: "ABC-1", etiqueta: "Registro" },
    ]);
  });

  it("sin datos verificables no hay indicadores", () => {
    expect(componerIndicadores({ bloquesNosotros: [], certificaciones: [], hoy })).toEqual([]);
    expect(componerIndicadores({ bloquesNosotros: undefined, certificaciones: [], hoy })).toEqual([]);
  });
});
