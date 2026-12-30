import { afterEach, describe, expect, it, vi } from "vitest";

import { urlSitio } from "./url-sitio";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("urlSitio", () => {
  it("quita la barra final cuando la variable de entorno la trae", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://grovelabperu.com.pe/");

    expect(urlSitio()).toBe("https://grovelabperu.com.pe");
  });

  it("deja igual la URL cuando ya no trae barra final", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://grovelabperu.com.pe");

    expect(urlSitio()).toBe("https://grovelabperu.com.pe");
  });

  it("usa localhost:3000 si no hay variable de entorno", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);

    expect(urlSitio()).toBe("http://localhost:3000");
  });
});
