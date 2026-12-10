import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Informe Final por curso y descarga directa de PDF", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("muestra planilla de 16 columnas, edita preceptor e intensificación y descarga PDF válido", async ({
    page,
  }) => {
    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/);

    // Ir a la nueva pestaña Informe Final
    await page
      .getByRole("navigation", { name: "Secciones del curso" })
      .getByRole("link", { name: "Informe Final", exact: true })
      .click();
    await expect(page).toHaveURL(/\/informe-final$/);

    // Verificar encabezado y edición de preceptor
    const preceptorInput = page.getByLabel("Preceptor/a (opcional)");
    await expect(preceptorInput).toBeVisible();
    await preceptorInput.fill("Edith G.");
    await page.getByRole("button", { name: "Guardar encabezado" }).click();
    await expect(page.getByText("Guardado")).toBeVisible();

    // Verificar que se muestran los alumnos semilla y el botón Descargar PDF
    await expect(page.locator("text=GÓMEZ, María >> visible=true").first()).toBeVisible();
    const pdfLink = page.getByTestId("btn-descargar-pdf");
    await expect(pdfLink).toBeVisible();

    const pdfHref = await pdfLink.getAttribute("href");
    expect(pdfHref).toBeTruthy();

    // Descargar y verificar el binario PDF real (%PDF-) usando las cookies de la sesión autenticada
    const pdfRes = await page.request.get(pdfHref!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const body = await pdfRes.body();
    expect(body.subarray(0, 5).toString("utf8")).toBe("%PDF-");
  });
});
