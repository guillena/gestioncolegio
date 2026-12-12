import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Informe Final por curso, INTEN 1° con CI/colores, CALIF. FINAL en 2 decimales y PDF", () => {
  test("muestra planilla de 16 columnas, edita preceptor y descarga PDF válido en curso semilla", async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/);

    await page
      .getByRole("navigation", { name: "Secciones del curso" })
      .getByRole("link", { name: "Informe Final", exact: true })
      .click();
    await expect(page).toHaveURL(/\/informe-final$/);

    const preceptorInput = page.getByLabel("Preceptor/a (opcional)");
    await expect(preceptorInput).toBeVisible();
    await preceptorInput.fill("Edith G.");
    await page.getByRole("button", { name: "Guardar encabezado" }).click();
    await expect(page.getByText("Guardado")).toBeVisible();

    await expect(
      page.locator("text=GÓMEZ, María >> visible=true").first()
    ).toBeVisible();
    const pdfLink = page.getByTestId("btn-descargar-pdf");
    await expect(pdfLink).toBeVisible();

    const pdfHref = await pdfLink.getAttribute("href");
    expect(pdfHref).toBeTruthy();

    const pdfRes = await page.request.get(pdfHref!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const body = await pdfRes.body();
    expect(body.subarray(0, 5).toString("utf8")).toBe("%PDF-");
  });

  test("admite CI o nota 1..10 con colores en INTEN 1° CUATRIM y calcula CALIF. FINAL en 2 decimales o CI", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const isMobile = test.info().project.name === "mobile";
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `InfCi ${tag}`,
        login: `infci_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio InfCi ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("4°");
    await page.getByLabel("División *").fill("B");
    await page.getByLabel("Materia *").fill("Química");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page
      .locator("article", { hasText: "4° B — Química" })
      .first();
    await expect(card).toBeVisible();
    await card.locator("a").first().click();
    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/asistencias$/, {
      timeout: 15000,
    });
    const cursoId = page.url().match(/\/cursos\/([^/]+)\/asistencias$/)![1];

    const impRes = await page.request.post(
      `/api/cursos/${cursoId}/alumnos/importar`,
      {
        data: {
          alumnos: [
            {
              apellido: "Suárez",
              nombre: "Camila",
              documento: `511${Date.now().toString().slice(-5)}`,
            },
          ],
        },
      }
    );
    expect(impRes.ok()).toBeTruthy();

    // Crear 1 contenido en C1 (nota 5.00) y 1 contenido en C2 (nota 8.50)
    await page.goto(`/cursos/${cursoId}/calificaciones`);
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 1");
    await page.getByLabel("Descripción del nuevo NAP").fill(" Materia y energía");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 1");

    const year = new Date().getFullYear();

    await page.getByLabel("Nombre del contenido *").fill("TP C1");
    await page.getByLabel("Fecha en que se vio *").fill(`${year}-04-15`);
    await page
      .getByRole("button", { name: "Guardar contenido en la grilla" })
      .click();
    await expect(
      page.getByRole("button", { name: "Agregar contenido" })
    ).toBeVisible();

    const inputC1 = isMobile
      ? page.getByLabel("Nota mobile Suárez TP C1")
      : page.getByLabel("Nota de Suárez Camila en TP C1");
    const saveC1 = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.status() === 200
    );
    await inputC1.fill("5");
    await inputC1.blur();
    await saveC1;

    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByLabel("Nombre del contenido *").fill("TP C2");
    await page.getByLabel("Fecha en que se vio *").fill(`${year}-09-15`);
    await page
      .getByRole("button", { name: "Guardar contenido en la grilla" })
      .click();
    await expect(
      page.getByRole("button", { name: "Agregar contenido" })
    ).toBeVisible();

    const inputC2 = isMobile
      ? page.getByLabel("Nota mobile Suárez TP C2")
      : page.getByLabel("Nota de Suárez Camila en TP C2");
    const saveC2 = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.status() === 200
    );
    await inputC2.fill("8.5");
    await inputC2.blur();
    await saveC2;

    // Ir a Informe Final
    await page.goto(`/cursos/${cursoId}/informe-final`);

    const intenInput = isMobile
      ? page.getByLabel("Mobile Inten 1° Suárez Camila")
      : page.getByLabel("Inten 1° Cuatrim Suárez Camila");
    const califFinalInput = isMobile
      ? page.getByLabel("Mobile Calif Final Suárez Camila")
      : page.getByLabel("Calif Final Suárez Camila");

    // 1. Sin INTEN 1°: promedio exacto de 5.00 y 8.50 = 6,75
    await expect(califFinalInput).toHaveAttribute("placeholder", "6,75");

    // 2. Ingresar "ci" -> normaliza a "CI", color "ci" y CALIF. FINAL muestra "CI"
    const saveCi = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.status() === 200
    );
    await intenInput.fill("ci");
    await intenInput.blur();
    await saveCi;

    await expect(intenInput).toHaveValue("CI");
    await expect(intenInput).toHaveAttribute("data-grade-color", "ci");

    const badgeCi = isMobile
      ? page.locator('[data-testid^="mobile-calif-final-ci-"]')
      : page.locator('[data-testid^="calif-final-ci-"]');
    await expect(badgeCi).toBeVisible();
    await expect(badgeCi).toHaveText("CI");

    // PDF con CI responde 200 válido
    const pdfHref = await page.getByTestId("btn-descargar-pdf").getAttribute("href");
    const pdfRes = await page.request.get(pdfHref!);
    expect(pdfRes.status()).toBe(200);

    // 3. Verificar colores por rango al escribir (<4 rojo, 4 a <7 verde, >=7 azul) y promedio exacto 8,00
    await intenInput.fill("3.5");
    await expect(intenInput).toHaveAttribute("data-grade-color", "rojo");

    await intenInput.fill("5.25");
    await expect(intenInput).toHaveAttribute("data-grade-color", "verde");

    const saveNota = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.status() === 200
    );
    await intenInput.fill("7.5");
    await expect(intenInput).toHaveAttribute("data-grade-color", "azul");
    await intenInput.blur();
    await saveNota;

    await expect(intenInput).toHaveValue("7.50");
    await expect(califFinalInput).toHaveAttribute("placeholder", "8,00");
  });
});
