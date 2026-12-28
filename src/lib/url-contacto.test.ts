import { afterEach, describe, expect, it, vi } from "vitest";

import {
  enlaceWhatsAppConsulta,
  enlaceWhatsAppGenerico,
  NUMERO_DE_PRUEBA,
  obtenerWhatsAppNumber,
} from "./url-contacto.ts";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("obtenerWhatsAppNumber", () => {
  it("sin variable o vacía no hay número", () => {
    vi.stubEnv("WHATSAPP_NUMBER", "");
    expect(obtenerWhatsAppNumber()).toBeUndefined();
    expect(enlaceWhatsAppGenerico()).toBeNull();
  });

  it("un número inválido se descarta también en los enlaces de consulta", () => {
    for (const invalido of ["12345", "+51 98-76", "abc"]) {
      vi.stubEnv("WHATSAPP_NUMBER", invalido);
      expect(obtenerWhatsAppNumber()).toBeUndefined();
      expect(enlaceWhatsAppGenerico()).toBeNull();
      expect(enlaceWhatsAppConsulta("hola")).toBeNull();
    }
  });

  it("agrega el código de país a un celular de 9 dígitos", () => {
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("WHATSAPP_NUMBER", NUMERO_DE_PRUEBA.slice(2));
    expect(obtenerWhatsAppNumber()).toBe(NUMERO_DE_PRUEBA);
    expect(enlaceWhatsAppGenerico()).toBe(`https://wa.me/${NUMERO_DE_PRUEBA}`);
    expect(enlaceWhatsAppConsulta("Hola mundo")).toBe(
      `https://wa.me/${NUMERO_DE_PRUEBA}?text=Hola%20mundo`,
    );
  });

  it("en producción de Vercel descarta el número ficticio, con o sin código de país", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    for (const ficticio of ["900000000", "51900000000", "+51 900 000 000"]) {
      vi.stubEnv("WHATSAPP_NUMBER", ficticio);
      expect(obtenerWhatsAppNumber()).toBeUndefined();
      expect(enlaceWhatsAppGenerico()).toBeNull();
    }
  });

  it("en producción de Vercel un número real sigue funcionando", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("WHATSAPP_NUMBER", "987654321");
    expect(obtenerWhatsAppNumber()).toBe("51987654321");
    expect(enlaceWhatsAppGenerico()).toBe("https://wa.me/51987654321");
  });

  it("en la vista previa de Vercel no se bloquea el número ficticio", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("WHATSAPP_NUMBER", "900000000");
    expect(obtenerWhatsAppNumber()).toBe(NUMERO_DE_PRUEBA);
  });
});
