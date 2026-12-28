import { beforeEach, describe, expect, it, vi } from "vitest";

const { crear, contar, leerProductos } = vi.hoisted(() => ({
  crear: vi.fn(),
  contar: vi.fn(),
  leerProductos: vi.fn(),
}));

vi.mock("@/lib/payload-client", () => ({
  getPayloadClient: async () => ({ create: crear, count: contar }),
}));
vi.mock("@/lib/pedido/productos-pedido.ts", () => ({
  leerProductosPedido: leerProductos,
}));

import { solicitarPedidoProducto } from "./actions";

const cuajado = {
  id: 7,
  slug: "cuajado",
  nombre: "Cuajado",
  presentaciones: ["500 ml", "1 L", "20 L"],
};

beforeEach(() => {
  vi.stubEnv("WHATSAPP_NUMBER", "51900000000");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://grovelabperu.com.pe");
  crear.mockReset().mockResolvedValue({ id: 12 });
  contar.mockReset().mockResolvedValue({ totalDocs: 0 });
  leerProductos.mockReset().mockResolvedValue([cuajado]);
});

describe("solicitarPedidoProducto", () => {
  it("genera el enlace wa.me con cada presentación, su cantidad y el enlace del producto", async () => {
    const resultado = await solicitarPedidoProducto({
      slug: "cuajado",
      items: [
        { presentacion: "1 L", cantidad: 2 },
        { presentacion: "20 L", cantidad: 1 },
      ],
    });

    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.url.startsWith("https://wa.me/51900000000?text=")).toBe(true);
    expect(new URL(resultado.url).searchParams.get("text")).toBe(
      [
        "Hola Grovelab, quiero cotizar este pedido (N.º 0012):",
        "• Cuajado",
        "  - 1 L × 2",
        "  - 20 L × 1",
        "Total: 3 unidades",
        "Por favor, confírmenme precio y disponibilidad.",
        "Producto: https://grovelabperu.com.pe/productos/cuajado",
      ].join("\n"),
    );
    expect(resultado.numero).toBe(12);
  });

  it("guarda el pedido sin datos personales", async () => {
    await solicitarPedidoProducto({
      slug: "cuajado",
      items: [{ presentacion: "1 L", cantidad: 2 }],
    });
    expect(crear).toHaveBeenCalledTimes(1);
    const { data } = crear.mock.calls[0]![0];
    expect(data).toMatchObject({ estado: "nuevo", destino: "general", aceptoPolitica: false });
    expect(data.nombre).toBeUndefined();
    expect(data.telefono).toBeUndefined();
    expect(data.items).toEqual([
      { producto: 7, nombreProducto: "Cuajado", presentacion: "1 L", cantidad: 2 },
    ]);
  });

  it("suma la misma presentación repetida", async () => {
    const resultado = await solicitarPedidoProducto({
      slug: "cuajado",
      items: [
        { presentacion: "1 L", cantidad: 2 },
        { presentacion: "1 L", cantidad: 3 },
      ],
    });
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(new URL(resultado.url).searchParams.get("text")).toContain("• Cuajado — 1 L × 5");
  });

  it("rechaza una solicitud sin presentaciones", async () => {
    const resultado = await solicitarPedidoProducto({ slug: "cuajado", items: [] });
    expect(resultado).toEqual({
      ok: false,
      mensaje: "Agrega al menos una presentación a tu pedido.",
    });
    expect(crear).not.toHaveBeenCalled();
  });

  it("rechaza cantidades inválidas", async () => {
    for (const cantidad of [0, -1, 1.5, 10000]) {
      const resultado = await solicitarPedidoProducto({
        slug: "cuajado",
        items: [{ presentacion: "1 L", cantidad }],
      });
      expect(resultado.ok).toBe(false);
    }
    expect(crear).not.toHaveBeenCalled();
  });

  it("rechaza una presentación que el producto ya no tiene", async () => {
    const resultado = await solicitarPedidoProducto({
      slug: "cuajado",
      items: [{ presentacion: "200 L", cantidad: 1 }],
    });
    expect(resultado.ok).toBe(false);
    expect(crear).not.toHaveBeenCalled();
  });

  it("rechaza un producto que no está publicado o no admite pedido", async () => {
    leerProductos.mockResolvedValue([]);
    const resultado = await solicitarPedidoProducto({
      slug: "cuajado",
      items: [{ presentacion: "1 L", cantidad: 1 }],
    });
    expect(resultado.ok).toBe(false);
  });

  it("sin número general no hay solicitud directa", async () => {
    vi.stubEnv("WHATSAPP_NUMBER", "");
    const resultado = await solicitarPedidoProducto({
      slug: "cuajado",
      items: [{ presentacion: "1 L", cantidad: 1 }],
    });
    expect(resultado.ok).toBe(false);
    expect(crear).not.toHaveBeenCalled();
  });

  it("si no se puede guardar, el pedido sale igual por WhatsApp (sin N.º)", async () => {
    crear.mockRejectedValue(new Error("base caída"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const resultado = await solicitarPedidoProducto({
      slug: "cuajado",
      items: [{ presentacion: "1 L", cantidad: 1 }],
    });
    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.numero).toBeNull();
    expect(new URL(resultado.url).searchParams.get("text")).toMatch(/^Hola Grovelab, quiero cotizar este pedido:\n/);
  });
});
