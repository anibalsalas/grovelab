import { describe, expect, it } from "vitest";

import { descripcionSeo, tituloSeo, type DatosFichaSeo } from "./metadatos-seo";

const SUFIJO_LAYOUT = " — Grovelab";

function tituloConSufijo(datos: DatosFichaSeo): string {
  return `${tituloSeo(datos)}${SUFIJO_LAYOUT}`;
}

describe("tituloSeo", () => {
  it("llega a 30 caracteres con el sufijo incluso con un nombre de producto muy corto", () => {
    const titulo = tituloConSufijo({ tipo: "producto", nombre: "PK-65", categoria: "Fungicida" });
    expect(titulo.length).toBeGreaterThanOrEqual(30);
    expect(titulo).not.toContain("Grovelab — Grovelab");
  });

  it("llega a 30 caracteres con el sufijo para un producto sin categoría (caso defensivo)", () => {
    const titulo = tituloConSufijo({ tipo: "producto", nombre: "PK-65" });
    expect(titulo.length).toBeGreaterThanOrEqual(30);
  });

  it("llega a 30 caracteres con el sufijo incluso con un nombre de cultivo de 3 letras", () => {
    const titulo = tituloConSufijo({ tipo: "cultivo", nombre: "Vid" });
    expect(titulo.length).toBeGreaterThanOrEqual(30);
  });

  it("llega a 30 caracteres con el sufijo incluso con un título de noticia muy corto", () => {
    const titulo = tituloConSufijo({ tipo: "noticia", nombre: "Ok" });
    expect(titulo.length).toBeGreaterThanOrEqual(30);
  });

  it("no alarga un título de noticia que ya mide lo suficiente", () => {
    const original = "Grovelab participa en la feria agrícola del norte";
    const titulo = tituloSeo({ tipo: "noticia", nombre: original });
    expect(titulo).toBe(original);
  });
});

describe("descripcionSeo — sin resumen", () => {
  it("arma la descripción solo con datos reales para un producto con categoría y cultivos", () => {
    const descripcion = descripcionSeo({
      tipo: "producto",
      nombre: "Lignofol",
      categoria: "Bioestimulante",
      cultivosRelacionados: ["palto", "arándano", "vid"],
    });
    expect(descripcion.length).toBeGreaterThanOrEqual(120);
    expect(descripcion.length).toBeLessThanOrEqual(160);
    expect(descripcion).toContain("Lignofol");
    expect(descripcion).toContain("palto");
  });

  it("arma la descripción para un producto sin categoría ni cultivos (caso defensivo)", () => {
    const descripcion = descripcionSeo({ tipo: "producto", nombre: "PK-65" });
    expect(descripcion.length).toBeGreaterThanOrEqual(120);
    expect(descripcion.length).toBeLessThanOrEqual(160);
  });

  it("arma la descripción para un cultivo de nombre muy corto", () => {
    const descripcion = descripcionSeo({ tipo: "cultivo", nombre: "Vid" });
    expect(descripcion.length).toBeGreaterThanOrEqual(120);
    expect(descripcion.length).toBeLessThanOrEqual(160);
  });

  it("arma la descripción para una noticia de título muy corto", () => {
    const descripcion = descripcionSeo({ tipo: "noticia", nombre: "Ok" });
    expect(descripcion.length).toBeGreaterThanOrEqual(120);
    expect(descripcion.length).toBeLessThanOrEqual(160);
  });

  it("nunca inventa dosis, registro SENASA ni periodos de carencia", () => {
    const descripcion = descripcionSeo({ tipo: "producto", nombre: "PK-65", categoria: "Fungicida" });
    expect(descripcion.toLowerCase()).not.toContain("senasa");
    expect(descripcion.toLowerCase()).not.toContain("dosis");
    expect(descripcion.toLowerCase()).not.toContain("carencia");
  });
});

describe("descripcionSeo — producto con muchos cultivos relacionados", () => {
  it("menciona como máximo 2 cultivos y no los lista todos (hallazgo real en /productos/pk-65)", () => {
    const cultivos = [
      "Arroz",
      "Algodón",
      "Alcachofa",
      "Sandía",
      "Melón",
      "Zapallo",
      "Espárrago",
      "Frutales",
      "Hortalizas",
      "Maíz",
      "Papa",
      "Soya",
      "Frijol",
    ];
    const descripcion = descripcionSeo({
      tipo: "producto",
      nombre: "PK 65",
      categoria: "Fertilizante foliar",
      cultivosRelacionados: cultivos,
    });

    expect(descripcion.length).toBeLessThanOrEqual(160);
    expect(descripcion).toContain("Arroz");
    expect(descripcion).not.toContain("Frijol");
    expect(descripcion).toContain("otros cultivos");
  });
});

describe("descripcionSeo — con resumen", () => {
  it("usa el resumen tal cual cuando ya mide entre 120 y 160", () => {
    const resumen =
      "Bioestimulante foliar a base de aminoácidos libres que mejora el cuajado y el llenado de fruto en cultivos frutales de exportación durante todo el ciclo.";
    expect(resumen.length).toBeGreaterThanOrEqual(120);
    expect(resumen.length).toBeLessThanOrEqual(160);

    const descripcion = descripcionSeo({ tipo: "producto", nombre: "Cuajado", resumen });
    expect(descripcion).toBe(resumen);
  });

  it("completa con una frase de cierre cuando el resumen es real pero corto", () => {
    const resumen = "Fungicida sistémico para el control preventivo de hongos.";
    const descripcion = descripcionSeo({ tipo: "producto", nombre: "PK-65", resumen });

    expect(descripcion.startsWith(resumen)).toBe(true);
    expect(descripcion.length).toBeGreaterThanOrEqual(120);
    expect(descripcion.length).toBeLessThanOrEqual(160);
  });

  it("ignora un resumen demasiado corto para aportar algo (menos de 40 caracteres)", () => {
    const descripcion = descripcionSeo({
      tipo: "cultivo",
      nombre: "Vid",
      resumen: "Uva de mesa.",
    });
    expect(descripcion).not.toContain("Uva de mesa.");
    expect(descripcion.length).toBeGreaterThanOrEqual(120);
  });

  it("recorta en un espacio y agrega … cuando el resumen pasa de 160 caracteres", () => {
    const resumenLargo =
      "Este es un resumen deliberadamente muy largo, escrito para comprobar que la función de descripción recorta el texto en un límite de palabra y agrega puntos suspensivos al final en vez de cortar a la mitad de una palabra.";
    const descripcion = descripcionSeo({ tipo: "noticia", nombre: "Noticia", resumen: resumenLargo });

    expect(descripcion.length).toBeLessThanOrEqual(160);
    expect(descripcion.endsWith("…")).toBe(true);
    expect(descripcion).not.toContain("  ");
  });
});
