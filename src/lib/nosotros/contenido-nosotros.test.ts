import { describe, expect, it } from "vitest";

import { contenidoGrovelab2026 } from "@/seed/contenido-grovelab-2026";

import {
  aniosDeTrayectoria,
  componerContenidoNosotros,
  componerEspecialidades,
  componerHistoria,
  extraerAnioFundacion,
  extraerFundador,
} from "./contenido-nosotros";

const bloquesReales = contenidoGrovelab2026.nosotros.bloques;

describe("componerContenidoNosotros", () => {
  it("clasifica los bloques reales de Grovelab", () => {
    const contenido = componerContenidoNosotros(bloquesReales);
    expect(contenido.historia?.titulo).toBe("Nuestra historia");
    expect(contenido.principios.map((p) => p.clave)).toEqual(["mision", "vision"]);
    expect(contenido.compromiso?.titulo).toBe("Nuestro compromiso");
    expect(contenido.otros).toEqual([]);
  });

  it("no pierde ningún párrafo de la historia", () => {
    const historia = componerContenidoNosotros(bloquesReales).historia!;
    const original = bloquesReales[0].cuerpo.split(/\n\s*\n/).length;
    const repartidos =
      (historia.apertura ? 1 : 0) +
      historia.relato.length +
      historia.etapas.filter((e) => e.clave !== "fundacion").length +
      (historia.cita ? 1 : 0);
    expect(repartidos).toBe(original);
  });

  it("deja los bloques no reconocidos en `otros` e ignora los vacíos", () => {
    const contenido = componerContenidoNosotros([
      { titulo: "Sedes", cuerpo: "Lima" },
      { titulo: "", cuerpo: "sin título" },
      { titulo: "Nuestros valores", cuerpo: "Valores del panel" },
      { titulo: "Nuestra misión", cuerpo: "Misión" },
    ]);
    expect(contenido.otros).toEqual([{ titulo: "Sedes", cuerpo: "Lima" }]);
    expect(contenido.principios.map((p) => p.clave)).toEqual(["mision", "valores"]);
  });

  it("tolera la ausencia de bloques", () => {
    expect(componerContenidoNosotros(undefined).historia).toBeNull();
  });
});

describe("componerHistoria", () => {
  it("extrae año, fundador, etapas documentadas y cita", () => {
    const historia = componerHistoria("Nuestra historia", bloquesReales[0].cuerpo);
    expect(historia.anioFundacion).toBe(2015);
    expect(historia.fundador).toBe("Ing. Rosinaldo Villegas");
    expect(historia.etapas.map((e) => e.marca)).toEqual([
      "2015",
      "Con los años",
      "Hoy",
      "Mañana",
    ]);
    expect(historia.cita).toMatch(/^Porque en GROVELAB/);
    expect(historia.relato).toHaveLength(2);
  });

  it("sin año ni frases reconocibles no inventa etapas", () => {
    const historia = componerHistoria("Historia", "Primer párrafo.\n\nSegundo párrafo.");
    expect(historia.anioFundacion).toBeNull();
    expect(historia.etapas).toEqual([]);
    expect(historia.relato).toEqual(["Segundo párrafo."]);
  });
});

describe("extracciones", () => {
  it("año solo junto a la palabra de fundación", () => {
    expect(extraerAnioFundacion("En 2020 crecimos. Fue fundada en el año 2015.")).toBe(2015);
    expect(extraerAnioFundacion("En 2020 crecimos.")).toBeNull();
  });

  it("fundador solo con un tratamiento profesional", () => {
    expect(extraerFundador("fundada por el Ing. Ana Pérez, con")).toBe("Ing. Ana Pérez");
    expect(extraerFundador("fundada por el equipo")).toBeNull();
  });
});

describe("aniosDeTrayectoria", () => {
  it("cuenta solo los años completos seguros", () => {
    expect(aniosDeTrayectoria(2015, new Date("2026-12-01T12:00:00Z"))).toBe(10);
    expect(aniosDeTrayectoria(2015, new Date("2016-06-01T12:00:00Z"))).toBe(0);
  });

  it("usa el año de Lima, no el UTC", () => {
    // 1 de enero 03:00 UTC = 31 de diciembre 22:00 en Lima.
    expect(aniosDeTrayectoria(2015, new Date("2027-01-01T03:00:00Z"))).toBe(10);
  });
});

describe("componerEspecialidades", () => {
  const categorias = [
    { nombre: "Bio nutricionales", slug: "bio-nutricionales" },
    { nombre: "Fertilizante foliar", slug: "fertilizante-foliar" },
    { nombre: "Bioestimulante", slug: "bioestimulante" },
    { nombre: "Fungicida", slug: "fungicida" },
    { nombre: "Insecticida agrícola", slug: "insecticida-agricola" },
  ];

  it("enlaza al filtro cuando la línea tiene una sola categoría", () => {
    const lineas = componerEspecialidades([bloquesReales[0].cuerpo], categorias);
    expect(lineas.map((l) => l.nombre)).toEqual([
      "Nutrición vegetal",
      "Bioestimulación",
      "Protección fitosanitaria",
    ]);
    expect(lineas[0]!.href).toBe("/productos");
    expect(lineas[1]!.href).toBe("/productos?categoria=bioestimulante");
    expect(lineas[2]!.categorias.map((c) => c.slug)).toEqual([
      "fungicida",
      "insecticida-agricola",
    ]);
  });

  it("omite las líneas que los textos no nombran", () => {
    expect(componerEspecialidades(["Solo bioestimulación."], [])).toHaveLength(1);
  });
});
