import { describe, expect, it } from "vitest";

import {
  cultivosDestacados,
  filtrarCultivos,
  mensajeConsultaCultivo,
  sugerirCultivos,
  textoProductos,
  textoResultados,
  urlProductosDeCultivo,
  type CultivoCatalogo,
} from "./catalogo-cultivos.ts";

function cultivo(
  slug: string,
  nombre: string,
  extra: Partial<CultivoCatalogo> = {},
): CultivoCatalogo {
  return {
    id: 1,
    slug,
    nombre,
    imagen: null,
    credito: null,
    totalProductos: 0,
    destacado: false,
    enlaceConsulta: null,
    ...extra,
  };
}

const lista = [
  cultivo("vid", "Vid", { totalProductos: 5 }),
  cultivo("aji", "Ají", { totalProductos: 3 }),
  cultivo("arandano", "Arándano"),
  cultivo("palto", "Palto", { totalProductos: 2 }),
  cultivo("arroz", "Arroz", { totalProductos: 4 }),
  cultivo("cafe", "Café", { totalProductos: 3, destacado: true }),
];

const nombres = (cultivos: CultivoCatalogo[]) => cultivos.map((c) => c.nombre);

describe("filtrarCultivos", () => {
  it("ordena alfabéticamente respetando las tildes del español", () => {
    expect(nombres(filtrarCultivos(lista, "", "todos"))).toEqual([
      "Ají",
      "Arándano",
      "Arroz",
      "Café",
      "Palto",
      "Vid",
    ]);
  });

  it("ignora mayúsculas y tildes al buscar", () => {
    expect(nombres(filtrarCultivos(lista, "AJI", "todos"))).toEqual(["Ají"]);
    expect(nombres(filtrarCultivos(lista, "  arandano ", "todos"))).toEqual(["Arándano"]);
    expect(nombres(filtrarCultivos(lista, "cafe", "todos"))).toEqual(["Café"]);
  });

  it("devuelve vacío cuando nada coincide", () => {
    expect(filtrarCultivos(lista, "zzz", "todos")).toEqual([]);
  });

  it("«con productos» excluye los que no tienen productos publicados", () => {
    const resultado = nombres(filtrarCultivos(lista, "", "con-productos"));
    expect(resultado).not.toContain("Arándano");
    expect(resultado).toHaveLength(5);
  });

  it("«destacados» incluye a los prioritarios y a los marcados en el panel", () => {
    expect(nombres(filtrarCultivos(lista, "", "destacados"))).toEqual([
      "Arándano",
      "Café",
      "Palto",
      "Vid",
    ]);
  });

  it("combina búsqueda y filtro", () => {
    expect(nombres(filtrarCultivos(lista, "ar", "con-productos"))).toEqual(["Arroz"]);
  });
});

describe("cultivosDestacados", () => {
  it("pone primero Palto, Arándano y Vid y luego los marcados", () => {
    expect(nombres(cultivosDestacados(lista))).toEqual(["Palto", "Arándano", "Vid", "Café"]);
  });

  it("omite a un prioritario que no exista", () => {
    expect(nombres(cultivosDestacados([cultivo("vid", "Vid")]))).toEqual(["Vid"]);
  });
});

describe("sugerirCultivos", () => {
  it("no sugiere nada sin texto", () => {
    expect(sugerirCultivos(lista, "  ")).toEqual([]);
  });

  it("prioriza los nombres que empiezan por lo escrito", () => {
    expect(nombres(sugerirCultivos(lista, "ar"))).toEqual(["Arándano", "Arroz"]);
    expect(nombres(sugerirCultivos(lista, "a"))[0]).toBe("Ají");
  });

  it("respeta el máximo", () => {
    expect(sugerirCultivos(lista, "a", 2)).toHaveLength(2);
  });
});

describe("textos y enlaces", () => {
  it("conjuga el conteo de productos", () => {
    expect(textoProductos(0)).toBe("Sin productos publicados");
    expect(textoProductos(1)).toBe("1 producto publicado");
    expect(textoProductos(4)).toBe("4 productos publicados");
  });

  it("conjuga el conteo de resultados", () => {
    expect(textoResultados(0)).toBe("No hay cultivos que coincidan");
    expect(textoResultados(1)).toBe("1 cultivo");
    expect(textoResultados(47)).toBe("47 cultivos");
  });

  it("enlaza a /productos con el parámetro de cultivo existente", () => {
    expect(urlProductosDeCultivo("vid")).toBe("/productos?cultivo=vid");
  });

  it("el mensaje de WhatsApp nombra el cultivo y se codifica sin perder tildes", () => {
    const mensaje = mensajeConsultaCultivo("Arándano");
    expect(mensaje).toContain("arándano");
    expect(decodeURIComponent(encodeURIComponent(mensaje))).toBe(mensaje);
  });
});
