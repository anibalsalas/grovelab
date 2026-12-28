import { describe, expect, it } from "vitest";

import config, { CABECERAS_DE_SEGURIDAD } from "../../next.config";

type Regla = { source: string; headers: { key: string; value: string }[] };

async function reglas(): Promise<Regla[]> {
  return (await config.headers?.()) as Regla[];
}

describe("cabeceras de seguridad (next.config.ts)", () => {
  it("se envían en todas las rutas, públicas y del panel", async () => {
    const regla = (await reglas()).find((r) => r.source === "/:path*" && r.headers.some((h) => h.key === "X-Frame-Options"));
    expect(regla).toBeDefined();
    const valores = Object.fromEntries((regla?.headers ?? []).map((h) => [h.key, h.value]));
    expect(valores["X-Content-Type-Options"]).toBe("nosniff");
    expect(valores["X-Frame-Options"]).toBe("DENY");
    expect(valores["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(valores["Permissions-Policy"]).toContain("camera=()");
    expect(valores["Permissions-Policy"]).toContain("geolocation=()");
  });

  it("la lista exportada contiene las cuatro cabeceras esperadas", () => {
    expect(CABECERAS_DE_SEGURIDAD.map((h) => h.key).sort()).toEqual(
      ["Permissions-Policy", "Referrer-Policy", "X-Content-Type-Options", "X-Frame-Options"],
    );
  });

  it("las pistas de tema (Critical-CH) siguen solo en /admin: en el sitio público costaban una redirección (plan 05)", async () => {
    for (const regla of await reglas()) {
      const lleva = regla.headers.some((h) => h.key === "Critical-CH");
      expect(lleva, `la regla ${regla.source} no debería llevar Critical-CH`).toBe(regla.source === "/admin/:path*");
    }
  });
});
