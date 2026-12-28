import { afterEach, describe, expect, it, vi } from "vitest";

import { fijarSeleccion, obtenerSeleccion, SELECCION_VACIA, suscribirSeleccion } from "./seleccion-detalle";

afterEach(() => fijarSeleccion(null));

describe("selección del pedido en el listado", () => {
  it("empieza sin selección y conserva el mismo objeto mientras no cambia", () => {
    expect(obtenerSeleccion()).toBe(SELECCION_VACIA);
    expect(obtenerSeleccion()).toBe(obtenerSeleccion());
  });

  it("avisa a quien escucha solo cuando la selección cambia de verdad", () => {
    const oyente = vi.fn();
    const baja = suscribirSeleccion(oyente);
    fijarSeleccion("25");
    fijarSeleccion("25");
    expect(oyente).toHaveBeenCalledTimes(1);
    expect(obtenerSeleccion().id).toBe("25");
    fijarSeleccion("24");
    expect(oyente).toHaveBeenCalledTimes(2);
    baja();
  });

  it("al cerrar vuelve a la selección vacía y deja de avisar a quien se dio de baja", () => {
    const oyente = vi.fn();
    const baja = suscribirSeleccion(oyente);
    fijarSeleccion("25");
    fijarSeleccion(null);
    expect(obtenerSeleccion()).toBe(SELECCION_VACIA);
    baja();
    fijarSeleccion("30");
    expect(oyente).toHaveBeenCalledTimes(2);
  });
});
