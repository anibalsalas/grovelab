import { describe, expect, it } from "vitest";

import { PRESENTACION_A_CONSULTAR } from "./esquema.ts";
import { presentacionesParaPedido } from "./presentaciones.ts";
import { textoUnidades } from "./texto-unidades.ts";

describe("presentacionesParaPedido", () => {
  it("devuelve las etiquetas cargadas, sin espacios y sin vacías", () => {
    expect(
      presentacionesParaPedido([
        { etiqueta: " 1 L " },
        { etiqueta: "" },
        { etiqueta: null },
        { etiqueta: "20 L" },
      ]),
    ).toEqual(["1 L", "20 L"]);
  });

  it("sin presentaciones cargadas ofrece «A consultar con el asesor»", () => {
    expect(presentacionesParaPedido([])).toEqual([PRESENTACION_A_CONSULTAR]);
    expect(presentacionesParaPedido(null)).toEqual([PRESENTACION_A_CONSULTAR]);
    expect(presentacionesParaPedido([{ etiqueta: "  " }])).toEqual([
      PRESENTACION_A_CONSULTAR,
    ]);
  });
});

describe("textoUnidades", () => {
  it("usa singular y plural", () => {
    expect(textoUnidades(1)).toBe("1 unidad");
    expect(textoUnidades(0)).toBe("0 unidades");
    expect(textoUnidades(12)).toBe("12 unidades");
  });
});
