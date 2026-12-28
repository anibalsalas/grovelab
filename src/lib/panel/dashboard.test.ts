import { describe, expect, it } from "vitest";

import {
  etiquetaEstadoPedido,
  formatoCantidad,
  layoutPorRol,
  resumenProductos,
  textoBorradores,
  textoNuevos,
} from "./dashboard";

const slugs = (rol: unknown) => layoutPorRol(rol).map((widget) => widget.widgetSlug);

describe("diseño del dashboard por rol", () => {
  it("el editor no recibe el widget de pedidos (llevan datos personales)", () => {
    expect(slugs("editor")).toEqual(["panel-encabezado", "panel-indicadores", "panel-accesos", "panel-consultas-recientes"]);
  });

  it("ventas no recibe consultas y sí pedidos", () => {
    expect(slugs("ventas")).toContain("panel-pedidos-recientes");
    expect(slugs("ventas")).not.toContain("panel-consultas-recientes");
  });

  it("el administrador recibe ambos listados", () => {
    expect(slugs("administrador")).toEqual(expect.arrayContaining(["panel-pedidos-recientes", "panel-consultas-recientes"]));
  });

  it("un rol desconocido o ausente solo recibe lo básico", () => {
    for (const rol of ["", "constructor", undefined, null]) {
      expect(slugs(rol)).toEqual(["panel-encabezado", "panel-indicadores", "panel-accesos"]);
    }
  });
});

describe("textos del dashboard", () => {
  it("distingue el cero de «no disponible»", () => {
    expect(formatoCantidad(0)).toBe("0");
    expect(formatoCantidad(null)).toBe("—");
    expect(formatoCantidad(1234)).toMatch(/1\D?234/);
  });

  it("traduce los estados reales del pedido y no inventa otros", () => {
    expect(etiquetaEstadoPedido("nuevo")).toBe("Nuevo");
    expect(etiquetaEstadoPedido("descartado")).toBe("Descartado");
    expect(etiquetaEstadoPedido("pagado")).toBe("pagado");
    expect(etiquetaEstadoPedido(undefined)).toBe("—");
  });

  it("usa singular y plural en las notas", () => {
    expect(textoBorradores(0)).toBe("Ninguno en borrador");
    expect(textoBorradores(1)).toBe("1 sin publicar");
    expect(textoBorradores(4)).toBe("4 sin publicar");
    expect(textoNuevos(0)).toBe("Ninguno nuevo");
    expect(textoNuevos(1)).toBe("1 nuevo");
    expect(textoNuevos(3)).toBe("3 nuevos");
  });

  it("resume los productos de un pedido", () => {
    expect(resumenProductos([])).toBe("—");
    expect(resumenProductos(undefined)).toBe("—");
    expect(resumenProductos([{ nombreProducto: "Koala" }])).toBe("Koala");
    expect(resumenProductos([{ nombreProducto: "Koala" }, { nombreProducto: "Todym" }, null])).toBe("Koala y 1 más");
    expect(resumenProductos([{ nombreProducto: 5 }])).toBe("—");
  });
});
