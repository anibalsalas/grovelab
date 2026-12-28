import { expect, test } from "@playwright/test";

test.describe("SEO básico del sitio público", () => {
  test("/robots.txt responde 200 y bloquea /admin/", async ({ request }) => {
    const respuesta = await request.get("/robots.txt");
    expect(respuesta.status()).toBe(200);

    const cuerpo = await respuesta.text();
    expect(cuerpo).toContain("Disallow: /admin/");
    expect(cuerpo).toContain("Sitemap:");
  });

  test("el sitemap lista al menos una ficha de producto y una de cultivo", async ({
    request,
  }) => {
    const respuesta = await request.get("/sitemap.xml");
    expect(respuesta.status()).toBe(200);

    const cuerpo = await respuesta.text();
    expect(cuerpo).toMatch(/<loc>[^<]*\/productos\/[^<]+<\/loc>/);
    expect(cuerpo).toMatch(/<loc>[^<]*\/cultivos\/[^<]+<\/loc>/);
  });

  test("cada página trae su propio canonical", async ({ page }) => {
    await page.goto("/nosotros");
    const canonical = page.locator('link[rel="canonical"]');

    await expect(canonical).toHaveAttribute("href", /\/nosotros$/);
  });
});
