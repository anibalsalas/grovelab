import { describe, expect, it } from "vitest";

import { urlWhatsapp } from "./destino.ts";
import { CANTIDAD_MAXIMA, type FilaPedido } from "./esquema.ts";
import {
  acotarCantidad,
  consolidarItems,
  construirEnlaceProducto,
  construirMensajeProducto,
  filasDelProducto,
  haySolicitudValida,
  totalUnidades,
} from "./solicitud-producto.ts";

const filas: FilaPedido[] = [
  { slug: "cuajado", presentacion: "1 L", cantidad: 2 },
  { slug: "koala", presentacion: "1 L", cantidad: 5 },
  { slug: "cuajado", presentacion: "20 L", cantidad: 1 },
];

describe("filas y totales del producto", () => {
  it("separa las filas del producto de las de otros productos", () => {
    expect(filasDelProducto(filas, "cuajado")).toHaveLength(2);
    expect(filasDelProducto(filas, "inexistente")).toEqual([]);
  });

  it("suma unidades, no filas", () => {
    expect(totalUnidades(filasDelProducto(filas, "cuajado"))).toBe(3);
    expect(totalUnidades([])).toBe(0);
  });
});

describe("acotarCantidad", () => {
  it("respeta el rango y corrige valores no válidos", () => {
    expect(acotarCantidad(0)).toBe(1);
    expect(acotarCantidad(-4)).toBe(1);
    expect(acotarCantidad(3.9)).toBe(3);
    expect(acotarCantidad(CANTIDAD_MAXIMA + 50)).toBe(CANTIDAD_MAXIMA);
    expect(acotarCantidad(Number.NaN)).toBe(1);
  });
});

describe("haySolicitudValida", () => {
  it("rechaza una solicitud vacía", () => {
    expect(haySolicitudValida([])).toBe(false);
  });

  it("rechaza cantidades fuera de rango o no enteras", () => {
    expect(haySolicitudValida([{ presentacion: "1 L", cantidad: 0 }])).toBe(false);
    expect(haySolicitudValida([{ presentacion: "1 L", cantidad: 1.5 }])).toBe(false);
    expect(
      haySolicitudValida([{ presentacion: "1 L", cantidad: CANTIDAD_MAXIMA + 1 }]),
    ).toBe(false);
  });

  it("acepta al menos una presentación con cantidad válida", () => {
    expect(haySolicitudValida([{ presentacion: "1 L", cantidad: 2 }])).toBe(true);
  });
});

describe("consolidarItems", () => {
  it("acumula la misma presentación y conserva las distintas", () => {
    expect(
      consolidarItems("cuajado", [
        { presentacion: "1 L", cantidad: 2 },
        { presentacion: "20 L", cantidad: 1 },
        { presentacion: "1 L", cantidad: 3 },
      ]),
    ).toEqual([
      { presentacion: "1 L", cantidad: 5 },
      { presentacion: "20 L", cantidad: 1 },
    ]);
  });
});

describe("mensaje de WhatsApp del producto", () => {
  const enlace = construirEnlaceProducto("https://grovelabperu.com.pe/", "cuajado");

  it("arma el enlace sin barras repetidas", () => {
    expect(enlace).toBe("https://grovelabperu.com.pe/productos/cuajado");
  });

  it("lista nombre, cada presentación con su cantidad y el enlace", () => {
    const mensaje = construirMensajeProducto({
      nombre: "Cuajado",
      enlace,
      items: [
        { presentacion: "1 L", cantidad: 2 },
        { presentacion: "20 L", cantidad: 1 },
      ],
    });
    expect(mensaje).toBe(
      [
        "Hola Grovelab, quiero cotizar este pedido:",
        "• Cuajado",
        "  - 1 L × 2",
        "  - 20 L × 1",
        "Total: 3 unidades",
        "Por favor, confírmenme precio y disponibilidad.",
        "Producto: https://grovelabperu.com.pe/productos/cuajado",
      ].join("\n"),
    );
  });

  it("no inventa precios ni disponibilidad", () => {
    const mensaje = construirMensajeProducto({
      nombre: "Cuajado",
      enlace,
      items: [{ presentacion: "1 L", cantidad: 1 }],
    });
    // Pide confirmar precio y disponibilidad, pero nunca publica un monto ni un stock.
    expect(mensaje).not.toMatch(/\bS\/\s?\d|\$\s?\d|\bstock\b/i);
  });

  it("codifica el mensaje en la URL de wa.me y se puede decodificar sin pérdida", () => {
    const mensaje = construirMensajeProducto({
      nombre: "Ají & Maíz",
      enlace,
      items: [{ presentacion: "500 ml", cantidad: 3 }],
      numeroPedido: 12,
    });
    const url = urlWhatsapp({ tipo: "general", digitos: "51999999999" }, mensaje);
    expect(url.startsWith("https://wa.me/51999999999?text=")).toBe(true);
    const texto = new URL(url).searchParams.get("text");
    expect(texto).toBe(mensaje);
    expect(texto).toContain("(N.º 0012)");
    expect(url).not.toContain("\n");
  });
});
