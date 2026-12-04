import { describe, expect, it } from "vitest";

import {
  clasificarServicio,
  componerContenidoServicios,
  extraerReferencias,
} from "./contenido-servicios";

const LEAD =
  "Importación directa, asesoría en trámites y logística para insumos agrícolas en el Perú.";

const IMPORTACION = {
  titulo: "Importación directa",
  descripcion:
    "Importadores directos de agroquímicos genéricos bajo el régimen de consumo propio de la Ley 30.190, además de productos nutricionales y bioestimulantes según las necesidades de cada cultivo y de acuerdo con agricultores, agroindustria y distribuidores.",
};

const ASESORIA = {
  titulo: "Asesoría y logística en importaciones",
  descripcion:
    "Asesoramos a empresas y personas naturales que deseen importar insumos agrícolas amparados en la Ley 30.190 y con autorización de SENASA. Apoyamos en nacionalización y transporte local para evitar costos imprevistos.",
};

describe("clasificarServicio", () => {
  it("reconoce importación y asesoría, con o sin tildes", () => {
    expect(clasificarServicio("Importación directa")).toBe("importacion");
    expect(clasificarServicio("Asesoría y logística en importaciones")).toBe("asesoria");
    expect(clasificarServicio("Registro de marca")).toBe("otro");
  });
});

describe("extraerReferencias", () => {
  it("devuelve la ley y SENASA tal como están escritas, sin repetir", () => {
    expect(extraerReferencias(`${IMPORTACION.descripcion} ${ASESORIA.descripcion}`)).toEqual([
      "Ley 30.190",
      "SENASA",
    ]);
  });

  it("no inventa referencias", () => {
    expect(extraerReferencias("Texto sin normas.")).toEqual([]);
  });
});

describe("componerContenidoServicios", () => {
  const contenido = componerContenidoServicios([IMPORTACION, ASESORIA], LEAD);
  const [importacion, asesoria] = contenido.servicios;

  it("reconoce los tres alcances de la importación y el régimen de la ley", () => {
    expect(importacion?.alcances.map((a) => a.etiqueta)).toEqual([
      "Agroquímicos genéricos",
      "Productos nutricionales",
      "Bioestimulantes",
    ]);
    expect(importacion?.alcances[0]?.detalle).toBe(
      "Bajo el régimen de consumo propio de la Ley 30.190",
    );
    expect(importacion?.beneficios).toEqual(["Productos según las necesidades de cada cultivo"]);
    expect(importacion?.referencias).toEqual(["Ley 30.190"]);
  });

  it("reconoce asesoría, trámites (del lead), nacionalización y transporte local", () => {
    expect(asesoria?.alcances.map((a) => a.etiqueta)).toEqual([
      "Asesoría en importaciones",
      "Trámites",
      "Nacionalización",
      "Transporte local",
    ]);
    expect(asesoria?.beneficios).toEqual(["Evitar costos imprevistos"]);
    expect(asesoria?.referencias).toEqual(["Ley 30.190", "SENASA"]);
  });

  it("conserva la descripción original completa", () => {
    expect(importacion?.descripcion).toBe(IMPORTACION.descripcion);
    expect(asesoria?.descripcion).toBe(ASESORIA.descripcion);
  });

  it("detecta los cuatro públicos y a qué servicio pertenece cada uno", () => {
    expect(contenido.segmentos.map((s) => [s.clave, s.servicio])).toEqual([
      ["agricultores", "Importación directa"],
      ["agroindustria", "Importación directa"],
      ["distribuidores", "Importación directa"],
      ["importadores", "Asesoría y logística en importaciones"],
    ]);
  });

  it("arma los tres pilares solo con lo que dicen los textos", () => {
    expect(contenido.pilares.map((p) => p.clave)).toEqual([
      "especializacion",
      "asesoria",
      "logistica",
    ]);
    expect(contenido.pilares[2]?.texto).toBe(
      "Apoyamos en nacionalización y transporte local para evitar costos imprevistos.",
    );
  });

  it("sin texto reconocible no muestra alcances, públicos ni pilares", () => {
    const vacio = componerContenidoServicios([{ titulo: "Otro servicio", descripcion: null }], "");
    expect(vacio.servicios[0]?.alcances).toEqual([]);
    expect(vacio.servicios[0]?.beneficios).toEqual([]);
    expect(vacio.segmentos).toEqual([]);
    expect(vacio.pilares).toEqual([]);
  });

  it("el lead no aporta alcances a un servicio de importación", () => {
    const solo = componerContenidoServicios(
      [{ titulo: "Importación directa", descripcion: "Importamos insumos." }],
      LEAD,
    );
    expect(solo.servicios[0]?.alcances).toEqual([]);
  });
});
