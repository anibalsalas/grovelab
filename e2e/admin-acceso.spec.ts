import { expect, test } from "@playwright/test";

test.describe("Acceso al panel Payload", () => {
  test("muestra el formulario de inicio de sesión en /admin/login", async ({
    page,
  }) => {
    await page.goto("/admin/login");

    await expect(page.getByRole("textbox", { name: /correo/i })).toBeVisible();
    // `exact`: el botón «Mostrar contraseña» también lleva esa palabra en su nombre.
    await expect(
      page.getByLabel("Contraseña", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /iniciar sesión/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Mostrar contraseña" }),
    ).toBeVisible();
  });

  test("sin correo configurado, pide la contraseña al administrador y no ofrece recuperarla", async ({ page }) => {
    await page.goto("/admin/login");

    await expect(page.getByText("Pide al administrador que la restablezca.")).toBeVisible();
    await expect(page.getByRole("link", { name: /¿Olvidaste tu contraseña\?/ })).toHaveCount(0);
  });

  test("/admin/forgot lleva al acceso y la API de recuperar no finge enviar un correo", async ({ page, request }) => {
    await page.goto("/admin/forgot");
    await expect(page).toHaveURL(/\/admin\/login/);

    const respuesta = await request.post("/api/users/forgot-password", { data: { email: "alguien@grovelab.invalid" } });
    expect(respuesta.status()).toBe(403);
    expect(await respuesta.text()).toContain("Pide al administrador");
  });

  test("redirige /admin al login sin sesión", async ({ page }) => {
    await page.goto("/admin");

    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("textbox", { name: /correo/i })).toBeVisible();
  });

  test("no expone usuarios por API sin sesión", async ({ request }) => {
    const response = await request.get("/api/users");

    expect([401, 403]).toContain(response.status());
  });

  test("no expone ni permite crear pedidos por API sin sesión", async ({
    request,
  }) => {
    const lectura = await request.get("/api/pedidos");
    expect([401, 403]).toContain(lectura.status());

    const creacion = await request.post("/api/pedidos", {
      data: { items: [], estado: "nuevo" },
    });
    expect([401, 403]).toContain(creacion.status());
  });
});
