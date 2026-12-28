import { describe, expect, it } from "vitest";

import { borradorSinIdentidad } from "./exigir-identidad-borrador";

describe("identidad mínima de un borrador", () => {
  const campo = "nombre";

  it("rechaza un borrador nuevo sin nombre, vacío o solo con espacios", () => {
    expect(borradorSinIdentidad({ data: { _status: "draft" }, originalDoc: undefined, campo })).toBe(true);
    expect(borradorSinIdentidad({ data: { _status: "draft", nombre: "" }, originalDoc: undefined, campo })).toBe(true);
    expect(borradorSinIdentidad({ data: { _status: "draft", nombre: "   " }, originalDoc: undefined, campo })).toBe(true);
    expect(borradorSinIdentidad({ data: { _status: "draft", nombre: null }, originalDoc: undefined, campo })).toBe(true);
  });

  it("acepta un borrador con nombre aunque le falte todo lo demás", () => {
    expect(borradorSinIdentidad({ data: { _status: "draft", nombre: "Zapallo" }, originalDoc: undefined, campo })).toBe(false);
  });

  it("no mira lo que se publica: publicar ya valida todo con la regla nativa", () => {
    expect(borradorSinIdentidad({ data: { _status: "published" }, originalDoc: undefined, campo })).toBe(false);
    expect(borradorSinIdentidad({ data: { _status: "published", nombre: "" }, originalDoc: undefined, campo })).toBe(false);
  });

  it("si la actualización no trae el campo, mira el documento guardado", () => {
    expect(borradorSinIdentidad({ data: { _status: "draft" }, originalDoc: { nombre: "Zapallo" }, campo })).toBe(false);
    expect(borradorSinIdentidad({ data: { _status: "draft" }, originalDoc: { nombre: "" }, campo })).toBe(true);
  });

  it("si la actualización vacía el nombre de un borrador, se rechaza", () => {
    expect(borradorSinIdentidad({ data: { _status: "draft", nombre: "" }, originalDoc: { _status: "draft", nombre: "Zapallo" }, campo })).toBe(true);
  });

  it("toma el estado del guardado cuando la petición no lo trae", () => {
    expect(borradorSinIdentidad({ data: { nombre: "" }, originalDoc: { _status: "draft", nombre: "Zapallo" }, campo })).toBe(true);
    expect(borradorSinIdentidad({ data: { nombre: "" }, originalDoc: { _status: "published", nombre: "Zapallo" }, campo })).toBe(false);
  });

  it("sirve para otro campo de identidad, como el título de una noticia", () => {
    expect(borradorSinIdentidad({ data: { _status: "draft", titulo: "" }, originalDoc: undefined, campo: "titulo" })).toBe(true);
    expect(borradorSinIdentidad({ data: { _status: "draft", titulo: "Nueva campaña" }, originalDoc: undefined, campo: "titulo" })).toBe(false);
  });

  it("no hace nada sin datos", () => {
    expect(borradorSinIdentidad({ data: undefined, originalDoc: undefined, campo })).toBe(false);
  });
});
