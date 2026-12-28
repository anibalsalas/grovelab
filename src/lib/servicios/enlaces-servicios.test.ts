import { describe, expect, it } from "vitest";

import {
  crearEnlaceConsulta,
  mensajeGeneral,
  mensajePublico,
  mensajeServicio,
} from "./enlaces-servicios";

const destino = { tipo: "general", digitos: "51900000000" } as const;

describe("crearEnlaceConsulta", () => {
  it("arma un wa.me con el mensaje codificado", () => {
    const enlace = crearEnlaceConsulta(destino, mensajeServicio("Importación directa"));
    expect(enlace.externo).toBe(true);
    expect(enlace.href.startsWith("https://wa.me/51900000000?text=")).toBe(true);
    const texto = new URL(enlace.href).searchParams.get("text");
    expect(texto).toBe("Hola, quiero consultar sobre el servicio «Importación directa» de Grovelab.");
  });

  it("codifica saltos, signos y tildes sin romper la URL", () => {
    const enlace = crearEnlaceConsulta(destino, "a&b=c?\nñ");
    expect(enlace.href).not.toContain("\n");
    expect(new URL(enlace.href).searchParams.get("text")).toBe("a&b=c?\nñ");
  });

  it("sin WhatsApp configurado lleva a Contacto, dentro del sitio", () => {
    expect(crearEnlaceConsulta(null, mensajeGeneral())).toEqual({
      href: "/contacto",
      externo: false,
    });
  });
});

describe("mensajes", () => {
  it("el mensaje por público incluye servicio y perfil", () => {
    expect(mensajePublico("Importación directa", "distribuidor")).toBe(
      "Hola, quiero consultar sobre el servicio «Importación directa» de Grovelab. Mi perfil: distribuidor.",
    );
  });
});
