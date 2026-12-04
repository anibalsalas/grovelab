import { describe, expect, it } from "vitest";

import { resolverSlug } from "./campo-slug.ts";
import { slugificar } from "./slugificar.ts";

describe("slugificar", () => {
  it("quita tildes y pasa a minúsculas", () => {
    expect(slugificar("Látigo")).toBe("latigo");
    expect(slugificar("Páprika")).toBe("paprika");
    expect(slugificar("Ñandú")).toBe("nandu");
  });

  it("convierte espacios y símbolos en un solo guion", () => {
    expect(slugificar("Sinotomil 90% SC")).toBe("sinotomil-90-sc");
    expect(slugificar("Koki NPK 20-20-20")).toBe("koki-npk-20-20-20");
    expect(slugificar("  Zinc   720  ")).toBe("zinc-720");
    expect(slugificar("All-Rise")).toBe("all-rise");
  });

  it("deja igual un slug ya válido", () => {
    expect(slugificar("pk-65")).toBe("pk-65");
    expect(slugificar("not-fly")).toBe("not-fly");
  });

  it("devuelve vacío si no queda ningún carácter útil", () => {
    expect(slugificar("%%% ---")).toBe("");
  });

  it("corta los textos muy largos sin dejar guion al final", () => {
    const largo = slugificar(`${"a".repeat(99)} bbbb`);
    expect(largo.length).toBeLessThanOrEqual(100);
    expect(largo.endsWith("-")).toBe(false);
  });
});

describe("resolverSlug", () => {
  it("genera el slug desde el nombre cuando está vacío", () => {
    expect(resolverSlug({ valor: "", nombre: "Sinofenuron 50 EC", operacion: "create" })).toBe(
      "sinofenuron-50-ec",
    );
    expect(resolverSlug({ valor: null, nombre: "Adetex", operacion: "create" })).toBe("adetex");
  });

  it("genera el slug al crear por API sin enviar el campo", () => {
    expect(resolverSlug({ valor: undefined, nombre: "Borone", operacion: "create" })).toBe("borone");
  });

  it("limpia lo escrito a mano", () => {
    expect(resolverSlug({ valor: "Mi Producto Nuevo", nombre: "Otro", operacion: "create" })).toBe(
      "mi-producto-nuevo",
    );
  });

  it("no pisa un slug válido escrito a mano", () => {
    expect(resolverSlug({ valor: "koala-2", nombre: "Koala", operacion: "update" })).toBe("koala-2");
  });

  it("no toca el slug si la actualización no lo trae (renombrar no cambia la URL)", () => {
    expect(
      resolverSlug({ valor: undefined, nombre: "Koala Plus", operacion: "update" }),
    ).toBeUndefined();
  });

  it("regenera si se borra el slug de un documento existente", () => {
    expect(resolverSlug({ valor: "", nombre: "Koala", operacion: "update" })).toBe("koala");
  });

  it("no inventa nada si no hay ni slug ni nombre", () => {
    expect(resolverSlug({ valor: "", nombre: undefined, operacion: "create" })).toBeUndefined();
    expect(resolverSlug({ valor: "", nombre: "   ", operacion: "create" })).toBeUndefined();
  });
});
