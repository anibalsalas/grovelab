import { describe, expect, it } from "vitest";

import { etiquetaRol, iniciales, nombreVisible } from "./cuenta";

describe("menú de cuenta", () => {
  it("traduce los roles del panel y no inventa otros", () => {
    expect(etiquetaRol("administrador")).toBe("Administrador");
    expect(etiquetaRol("editor")).toBe("Editor");
    expect(etiquetaRol("ventas")).toBe("Ventas");
    expect(etiquetaRol("constructor")).toBe("Usuario");
    expect(etiquetaRol(undefined)).toBe("Usuario");
  });

  it("usa la parte local del correo como nombre", () => {
    expect(nombreVisible("ana.perez@grovelab.pe")).toBe("ana.perez");
    expect(nombreVisible("")).toBe("Usuario");
    expect(nombreVisible(null)).toBe("Usuario");
  });

  it("saca dos iniciales", () => {
    expect(iniciales("ana.perez@grovelab.pe")).toBe("AP");
    expect(iniciales("editor@grovelab.pe")).toBe("ED");
    expect(iniciales("x@grovelab.pe")).toBe("X");
    expect(iniciales(undefined)).toBe("US");
  });
});
