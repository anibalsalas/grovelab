import { expect, test, type Locator, type Page } from "@playwright/test";

/** Tarjetas de «Nuestras soluciones» (productos destacados en el panel). */
function tarjetas(page: Page) {
  // Se identifica por sus radios de presentación: el botón pasa a «Agregado» al pulsarlo y la
  // tarjeta dejaría de coincidir (y `.first()` apuntaría a otra).
  return page.locator("article").filter({ has: page.getByRole("radio") });
}

const botonCarrito = (page: Page) =>
  page.getByRole("button", { name: /^Mi pedido,/ });

const carrito = (page: Page) =>
  page.getByRole("dialog", { name: "Mi pedido" });

/** El servidor exige unos segundos desde que carga la página hasta el envío (antiabuso). */
const ESPERA_ANTIABUSO_MS = 3500;

/**
 * React coloca `onClick` en el botón de la cabecera al hidratar. Un clic antes de eso se pierde
 * (en desarrollo la hidratación tarda), así que se espera a que esté listo.
 */
async function esperarHidratacion(page: Page) {
  await page.waitForFunction(() => {
    const boton = document.getElementById("boton-carrito");
    if (!boton) {
      return false;
    }
    const clave = Object.keys(boton).find((k) => k.startsWith("__reactProps$"));
    return Boolean(
      clave &&
        (boton as unknown as Record<string, { onClick?: unknown }>)[clave]?.onClick,
    );
  });
}

async function irA(page: Page, ruta: string) {
  await page.goto(ruta);
  await esperarHidratacion(page);
}

async function irAInicio(page: Page) {
  await irA(page, "/");
  const titular = page.getByRole("heading", { level: 1 });
  await expect(titular).toBeVisible();
  // Una caída de la base de datos muestra «Algo salió mal»: eso es un fallo, no «sin productos».
  await expect(titular).not.toHaveText("Algo salió mal");

  // La sección aparece al desplazarse (animación de entrada): se lleva a la vista para que
  // los selectores por rol la vean. Sin productos destacados la sección no existe.
  const seccion = page.locator("#soluciones-titulo");
  if ((await seccion.count()) > 0) {
    await seccion.scrollIntoViewIfNeeded();
    await expect(seccion).toBeVisible();
    await expect(tarjetas(page).first()).toBeVisible();
  }
}

async function elegirPresentacion(tarjeta: Locator, indice: number) {
  await tarjeta.getByRole("radio").nth(indice).check();
}

async function agregar(tarjeta: Locator) {
  // Tras pulsarlo el botón dice «Agregado» unos instantes: ambos textos son el mismo botón.
  await tarjeta
    .getByRole("button", { name: /^(Agregar al carrito|Agregado)/ })
    .click();
}

async function filasGuardadas(page: Page) {
  const guardado = await page.evaluate(() =>
    window.localStorage.getItem("grovelab.pedido.v1"),
  );
  return (
    JSON.parse(guardado ?? "{}") as {
      filas?: { slug: string; presentacion: string; cantidad: number }[];
    }
  ).filas ?? [];
}

test.describe("Inicio: Nuestras soluciones", () => {
  test("ya no existe «Buscar productos» y la nueva sección ocupa su lugar", async ({
    page,
  }) => {
    await irAInicio(page);
    await expect(
      page.getByRole("heading", { name: "Buscar productos" }),
    ).toHaveCount(0);
    await expect(page.getByRole("searchbox")).toHaveCount(0);

    const titulo = page.getByRole("heading", {
      name: "Soluciones que potencian tus cultivos",
    });
    test.skip(
      (await page.locator("#soluciones-titulo").count()) === 0,
      "No hay productos destacados publicados en el panel.",
    );
    await expect(titulo).toBeVisible();
    await expect(page.getByText("Nuestras soluciones")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Ver catálogo completo" }),
    ).toHaveAttribute("href", "/productos");
    // Una sola sección de productos en la portada.
    await expect(
      page.getByRole("heading", { name: "Productos destacados" }),
    ).toHaveCount(0);
  });

  test("el buscador de /productos sigue ahí", async ({ page }) => {
    await irA(page, "/productos");
    await expect(
      page.getByRole("searchbox", { name: /buscar productos/i }),
    ).toBeVisible();
  });
});

test.describe("Carrito global", () => {
  test("agregar muestra un aviso discreto, no abre el carrito y suma unidades", async ({
    page,
  }) => {
    await irAInicio(page);
    const primera = tarjetas(page).first();
    test.skip((await tarjetas(page).count()) === 0, "Sin tarjetas con pedido.");

    await expect(
      page.getByRole("button", { name: "Mi pedido, vacío" }),
    ).toBeVisible();

    await primera.getByRole("button", { name: "Aumentar cantidad" }).click();
    await agregar(primera);

    await expect(page.getByText(/agregado a tu pedido/)).toBeVisible();
    await expect(carrito(page)).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Mi pedido, 2 unidades" }),
    ).toBeVisible();
    await expect(primera.getByText("2 unidades en tu pedido")).toBeVisible();
  });

  test("acumula producto + presentación y separa presentaciones distintas", async ({
    page,
  }) => {
    await irAInicio(page);
    const primera = tarjetas(page).first();
    test.skip((await tarjetas(page).count()) === 0, "Sin tarjetas con pedido.");

    await elegirPresentacion(primera, 0);
    await agregar(primera);
    await agregar(primera);
    let filas = await filasGuardadas(page);
    expect(filas).toHaveLength(1);
    expect(filas[0]?.cantidad).toBe(2);

    const presentaciones = await primera.getByRole("radio").count();
    test.skip(presentaciones < 2, "El primer producto tiene una sola presentación.");

    await elegirPresentacion(primera, 1);
    await agregar(primera);
    filas = await filasGuardadas(page);
    expect(filas).toHaveLength(2);
    expect(filas[0]?.slug).toBe(filas[1]?.slug);
    expect(filas[0]?.presentacion).not.toBe(filas[1]?.presentacion);
    await expect(
      page.getByRole("button", { name: "Mi pedido, 3 unidades" }),
    ).toBeVisible();
  });

  test("el drawer edita, quita y vacía con confirmación; Escape devuelve el foco", async ({
    page,
  }) => {
    await irAInicio(page);
    const primera = tarjetas(page).first();
    test.skip((await tarjetas(page).count()) === 0, "Sin tarjetas con pedido.");
    await agregar(primera);

    await botonCarrito(page).click();
    const panel = carrito(page);
    await expect(panel).toBeVisible();
    await expect(panel.getByText("1 unidad").first()).toBeVisible();
    const lista = panel.getByRole("list", { name: "Productos de mi pedido" });
    await expect(lista.getByRole("listitem")).toHaveCount(1);

    // Cantidad con + y con escritura; el total y el botón de la cabecera la siguen.
    await panel.getByRole("button", { name: "Aumentar cantidad" }).click();
    await expect(panel.getByText("2 unidades").first()).toBeVisible();
    const campo = panel.getByRole("textbox", { name: "Cantidad" });
    await campo.fill("0");
    await campo.press("Enter");
    // Cero se acota al mínimo (1): nunca queda una cantidad inválida.
    await expect(campo).toHaveValue("1");
    await campo.fill("5");
    await campo.press("Enter");
    await expect(panel.getByText("5 unidades").first()).toBeVisible();

    // Escape cierra y devuelve el foco al botón de la cabecera.
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Mi pedido, 5 unidades" }),
    ).toBeFocused();

    // Vaciar pide confirmación y se puede cancelar.
    await botonCarrito(page).click();
    await panel.getByRole("button", { name: "Vaciar pedido" }).click();
    await panel.getByRole("button", { name: "Cancelar" }).click();
    await expect(lista).toBeVisible();
    await panel.getByRole("button", { name: "Vaciar pedido" }).click();
    await panel.getByRole("button", { name: "Sí, vaciar" }).click();
    await expect(
      panel.getByRole("heading", { name: "Tu pedido está vacío" }),
    ).toBeVisible();
    await expect(
      panel.getByRole("button", { name: "Continuar explorando" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Mi pedido, vacío" }),
    ).toBeVisible();

    // Quitar una línea suelta.
    await panel.getByRole("button", { name: "Continuar explorando" }).click();
    await expect(panel).toBeHidden();
    await agregar(primera);
    await botonCarrito(page).click();
    await panel.getByRole("button", { name: /^Quitar .* del pedido$/ }).click();
    await expect(
      panel.getByRole("heading", { name: "Tu pedido está vacío" }),
    ).toBeVisible();
  });

  test("el pedido se conserva al navegar y el carrito sigue disponible", async ({
    page,
  }) => {
    await irAInicio(page);
    const primera = tarjetas(page).first();
    test.skip((await tarjetas(page).count()) === 0, "Sin tarjetas con pedido.");
    await agregar(primera);

    await irA(page, "/productos");
    await expect(
      page.getByRole("button", { name: "Mi pedido, 1 unidad" }),
    ).toBeVisible();
    await botonCarrito(page).click();
    await expect(carrito(page)).toBeVisible();
    await expect(
      carrito(page).getByRole("list", { name: "Productos de mi pedido" }),
    ).toBeVisible();
  });

  test("un pedido guardado con un producto que ya no existe se limpia con un aviso", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "grovelab.pedido.v1",
        JSON.stringify({
          version: 1,
          filas: [
            { slug: "producto-que-no-existe-e2e", presentacion: "1 L", cantidad: 1 },
          ],
        }),
      );
    });
    await irA(page, "/productos");
    await botonCarrito(page).click();
    await expect(carrito(page).getByRole("status").last()).toContainText(
      "ya no está disponible",
    );
    await expect(
      carrito(page).getByRole("heading", { name: "Tu pedido está vacío" }),
    ).toBeVisible();
  });
});

test.describe("Carrito: envío por WhatsApp", () => {
  test("genera un único mensaje con el pedido y no vacía el carrito", async ({
    page,
  }) => {
    let urlWhatsApp: string | null = null;
    await page.route("https://wa.me/**", (route) => {
      urlWhatsApp = route.request().url();
      return route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<p>WhatsApp</p>",
      });
    });
    await irAInicio(page);
    const primera = tarjetas(page).first();
    test.skip((await tarjetas(page).count()) === 0, "Sin tarjetas con pedido.");
    await agregar(primera);
    await botonCarrito(page).click();
    await expect(carrito(page)).toBeVisible();

    await page.waitForTimeout(ESPERA_ANTIABUSO_MS);
    await carrito(page)
      .getByRole("button", { name: "Enviar pedido por WhatsApp" })
      .click();

    // Con zonas publicadas o con política, el carrito pide los datos antes de enviar.
    const pideDatos = await carrito(page)
      .getByRole("button", { name: "Volver a mi pedido" })
      .isVisible();
    test.skip(
      pideDatos,
      "El destino pide zona o datos personales: lo cubre pedido.spec.ts.",
    );

    await page.waitForURL(/^https:\/\/wa\.me\//);
    const url = new URL(urlWhatsApp ?? page.url());
    const texto = url.searchParams.get("text") ?? "";
    expect(texto).toMatch(/^Hola Grovelab, quiero cotizar este pedido \(N\.º \d{4,}\):/);
    expect(texto).toMatch(/• .+/);
    expect(texto).toMatch(/Total: \d+ unidad/);
    expect(texto).toContain("confírmenme precio y disponibilidad");

    // Abrir WhatsApp no confirma el envío: el pedido sigue guardado.
    await page.goBack();
    expect(await filasGuardadas(page)).toHaveLength(1);
  });

  test("con el carrito vacío no hay botón de enviar", async ({ page }) => {
    await irA(page, "/productos");
    await botonCarrito(page).click();
    await expect(
      carrito(page).getByRole("button", { name: "Enviar pedido por WhatsApp" }),
    ).toHaveCount(0);
  });
});

test.describe("Carrito en celular", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("el drawer ocupa el ancho disponible y no genera desbordamiento", async ({
    page,
  }) => {
    await irAInicio(page);
    const primera = tarjetas(page).first();
    test.skip((await tarjetas(page).count()) === 0, "Sin tarjetas con pedido.");
    await agregar(primera);
    await botonCarrito(page).click();
    const panel = carrito(page);
    await expect(panel).toBeVisible();

    const caja = await panel.boundingBox();
    expect(caja?.width).toBeLessThanOrEqual(390);
    const desborda = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(desborda).toBe(false);
    // El fondo no se desplaza mientras el carrito está abierto.
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow))
      .toBe("hidden");
  });
});
