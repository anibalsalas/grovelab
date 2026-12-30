import { describe, expect, it } from "vitest";

import { diaLimaAIso, isoADiaLima } from "./fechas-lima";
import { conCondicion, valorDeCondicion } from "./filtros-where";
import { numeroPedido, OPCIONES_ESTADO_PEDIDO, textoSolicitudes, totalUnidades, urlDetallePedido } from "./pedidos";

describe("totales y textos de pedidos", () => {
  it("suma las cantidades e ignora lo que no es número", () => {
    expect(totalUnidades([{ cantidad: 2 }, { cantidad: 3 }])).toBe(5);
    expect(totalUnidades([{ cantidad: "4" }, null, undefined, { cantidad: Number.NaN }, {}])).toBe(0);
    expect(totalUnidades(undefined)).toBe(0);
  });

  it("da el número de la solicitud", () => {
    expect(numeroPedido(25)).toBe("N.º 25");
    expect(numeroPedido(undefined)).toBe("—");
  });

  it("cuenta solicitudes en singular y plural", () => {
    expect(textoSolicitudes(0)).toBe("Sin solicitudes");
    expect(textoSolicitudes(1)).toBe("1 solicitud encontrada");
    expect(textoSolicitudes(17)).toBe("17 solicitudes encontradas");
  });

  it("ofrece solo los estados reales del pedido", () => {
    expect(OPCIONES_ESTADO_PEDIDO.map((opcion) => opcion.valor)).toEqual([
      "nuevo",
      "contactado",
      "cotizado",
      "cerrado",
      "descartado",
    ]);
  });
});

describe("fechas de Lima para el filtro", () => {
  it("convierte un día de Lima en el instante UTC de su inicio y de su fin", () => {
    expect(diaLimaAIso("2026-12-17", "inicio")).toBe("2026-12-17T05:00:00.000Z");
    expect(diaLimaAIso("2026-12-17", "fin")).toBe("2026-12-18T04:59:59.999Z");
  });

  it("rechaza fechas mal formadas", () => {
    expect(diaLimaAIso("17/12/2026", "inicio")).toBeUndefined();
    expect(diaLimaAIso("", "fin")).toBeUndefined();
    expect(diaLimaAIso("2026-13-45", "inicio")).toBeUndefined();
  });

  it("vuelve del instante al día de Lima, también cerca de la medianoche", () => {
    expect(isoADiaLima("2026-12-17T05:00:00.000Z")).toBe("2026-12-17");
    expect(isoADiaLima("2026-12-18T04:59:59.999Z")).toBe("2026-12-17");
    expect(isoADiaLima("2026-12-18T05:00:00.000Z")).toBe("2026-12-18");
    expect(isoADiaLima("no es una fecha")).toBe("");
  });
});

describe("rango de fechas en el filtro", () => {
  it("guarda desde y hasta del mismo campo sin pisarse", () => {
    const desde = conCondicion({}, "createdAt", "greater_than_equal", "2026-12-01T05:00:00.000Z");
    const rango = conCondicion(desde, "createdAt", "less_than_equal", "2026-12-18T04:59:59.999Z");
    expect(valorDeCondicion(rango, "createdAt", "greater_than_equal")).toBe("2026-12-01T05:00:00.000Z");
    expect(valorDeCondicion(rango, "createdAt", "less_than_equal")).toBe("2026-12-18T04:59:59.999Z");
  });

  it("cambiar un extremo conserva el otro, y quitarlo no deja basura", () => {
    const base = conCondicion(
      conCondicion({}, "createdAt", "greater_than_equal", "A"),
      "createdAt",
      "less_than_equal",
      "B",
    );
    const sinDesde = conCondicion(base, "createdAt", "greater_than_equal", "");
    expect(valorDeCondicion(sinDesde, "createdAt", "greater_than_equal")).toBe("");
    expect(valorDeCondicion(sinDesde, "createdAt", "less_than_equal")).toBe("B");
    expect(conCondicion(sinDesde, "createdAt", "less_than_equal", "")).toEqual({});
  });
});

describe("dirección del panel de detalle", () => {
  it("pide solo lo necesario y no carga el producto de cada ítem", () => {
    const url = decodeURIComponent(urlDetallePedido("25"));
    expect(url.startsWith("/api/pedidos/25?")).toBe(true);
    expect(url).toContain("select[estado]=true");
    expect(url).toContain("select[items][nombreProducto]=true");
    expect(url).not.toContain("select[items][producto]");
    expect(url).toContain("populate[zonas-comerciales][nombre]=true");
  });

  it("no deja que un id raro altere la dirección", () => {
    expect(urlDetallePedido("1/../users")).toContain("/api/pedidos/1%2F..%2Fusers?");
  });
});
