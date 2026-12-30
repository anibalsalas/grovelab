import { describe, expect, it } from "vitest";

import { altDesdeNombreArchivo, resolverAlt } from "./alt-imagen.ts";

describe("altDesdeNombreArchivo", () => {
  it("quita la extensión y cambia guiones por espacios", () => {
    expect(altDesdeNombreArchivo("adetex-1l.png")).toBe("Adetex 1l");
    expect(altDesdeNombreArchivo("koki_npk_20-20-20.webp")).toBe("Koki npk 20 20 20");
  });

  it("respeta las mayúsculas del nombre y sube la primera letra", () => {
    expect(altDesdeNombreArchivo("PK 65.png")).toBe("PK 65");
    expect(altDesdeNombreArchivo("látigo.jpg")).toBe("Látigo");
  });

  it("colapsa espacios repetidos", () => {
    expect(altDesdeNombreArchivo("  Zinc   720 .jpeg")).toBe("Zinc 720");
  });

  it("devuelve vacío si no queda ninguna letra", () => {
    expect(altDesdeNombreArchivo("1234.jpg")).toBe("");
    expect(altDesdeNombreArchivo("---.png")).toBe("");
  });
});

describe("resolverAlt", () => {
  const imagen = { mimetype: "image/png", nombreArchivo: "borone.png" };

  it("completa el alt vacío de una imagen nueva", () => {
    expect(resolverAlt({ alt: "", altGuardado: undefined, ...imagen })).toBe("Borone");
    expect(resolverAlt({ alt: null, altGuardado: undefined, ...imagen })).toBe("Borone");
    expect(resolverAlt({ alt: undefined, altGuardado: undefined, ...imagen })).toBe("Borone");
  });

  it("respeta lo que escribió el administrador", () => {
    expect(resolverAlt({ alt: "Envase de Borone 1 L", altGuardado: undefined, ...imagen })).toBeUndefined();
  });

  it("no pisa el alt guardado cuando la actualización no lo trae", () => {
    expect(resolverAlt({ alt: undefined, altGuardado: "Envase de Borone", ...imagen })).toBeUndefined();
  });

  it("regenera si el administrador borra el alt de una imagen existente", () => {
    expect(resolverAlt({ alt: "", altGuardado: "Envase de Borone", ...imagen })).toBe("Borone");
  });

  it("no completa nada en PDF", () => {
    expect(
      resolverAlt({ alt: "", altGuardado: undefined, mimetype: "application/pdf", nombreArchivo: "ficha.pdf" }),
    ).toBeUndefined();
  });

  it("no inventa nada si no hay archivo o el nombre no sirve", () => {
    expect(resolverAlt({ alt: "", altGuardado: undefined, mimetype: "image/png", nombreArchivo: undefined })).toBeUndefined();
    expect(resolverAlt({ alt: "", altGuardado: undefined, mimetype: "image/png", nombreArchivo: "1234.png" })).toBeUndefined();
  });
});
