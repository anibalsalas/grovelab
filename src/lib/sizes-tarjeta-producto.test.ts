import { describe, expect, it } from "vitest";

import { sizesTarjetaProducto } from "./sizes-tarjeta-producto";

describe("sizesTarjetaProducto", () => {
  it("reduce el ancho pedido para un envase angosto y alto (1568×3337, el caso medido)", () => {
    const sizes = sizesTarjetaProducto(1568, 3337);
    expect(sizes).toBe("(min-width: 56rem) 16vw, (min-width: 40rem) 23vw, 47vw");
  });

  it("no pide más del marco completo para una foto apaisada (más ancha que alta)", () => {
    const sizes = sizesTarjetaProducto(1200, 800);
    expect(sizes).toBe("(min-width: 56rem) 33vw, (min-width: 40rem) 50vw, 100vw");
  });

  it("usa el ancho del marco completo si no hay dimensiones (caso defensivo)", () => {
    const sizes = sizesTarjetaProducto(undefined, undefined);
    expect(sizes).toBe("(min-width: 56rem) 33vw, (min-width: 40rem) 50vw, 100vw");
  });

  it("usa el ancho del marco completo para una foto cuadrada", () => {
    const sizes = sizesTarjetaProducto(500, 500);
    expect(sizes).toBe("(min-width: 56rem) 33vw, (min-width: 40rem) 50vw, 100vw");
  });
});
