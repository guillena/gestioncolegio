import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Exportación de planilla de Asistencias en PDF", () => {
  test("bloquea descarga sin sesión con 401, muestra botón en Asistencias y descarga PDF A4 válido (completo y por cuatrimestre)", async ({
    page,
    request,
  }) => {
    // 1. Sin sesión -> 401
    const unauth = await request.get("/api/cursos/cualquier-id/asistencias/pdf");
    expect(unauth.status()).toBe(401);

    // 2. Autenticado -> abrir la vista Asistencias del curso semilla
    await loginAsAdmin(page);
    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });

    // 3. Control icono Descargar PDF con tooltip visible en desktop (1440px) y mobile (390px)
    const btnPdf = page.getByTestId("btn-descargar-asistencias-pdf");
    await expect(btnPdf).toBeVisible();
    await expect(btnPdf).toHaveText("");
    await expect(btnPdf).toHaveAttribute("aria-label", "Descargar PDF");
    await btnPdf.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Descargar PDF");
    const pdfHref = await btnPdf.getAttribute("href");
    expect(pdfHref).toMatch(/^\/api\/cursos\/.+\/asistencias\/pdf$/);

    // 4. Descarga completa (C1 + C2) -> HTTP 200, application/pdf y firma %PDF-
    const resFull = await page.request.get(pdfHref!);
    expect(resFull.status()).toBe(200);
    expect(resFull.headers()["content-type"]).toContain("application/pdf");
    expect(resFull.headers()["content-disposition"]).toContain("Asistencias_");
    expect(resFull.headers()["content-disposition"]).toContain(".pdf");
    const bodyFull = await resFull.body();
    expect(bodyFull.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(bodyFull.length).toBeGreaterThan(2000);
    const pdfText = bodyFull.toString("latin1");
    expect(pdfText).toContain("1.º Cuatrimestre");
    expect(pdfText).toContain("2.º Cuatrimestre");
    expect(pdfText).toContain("PÉREZ, Juan");

    // 5. Filtro opcional ?cuatrimestre=1 -> HTTP 200 (_C1.pdf)
    const resC1 = await page.request.get(`${pdfHref}?cuatrimestre=1`);
    expect(resC1.status()).toBe(200);
    expect(resC1.headers()["content-disposition"]).toContain("_C1.pdf");

    // 6. Parámetro cuatrimestre inválido -> HTTP 400
    const resInvalid = await page.request.get(`${pdfHref}?cuatrimestre=3`);
    expect(resInvalid.status()).toBe(400);

    // 7. Curso inexistente o ajeno -> HTTP 404
    const resNotFound = await page.request.get(
      "/api/cursos/curso-inexistente-999/asistencias/pdf"
    );
    expect(resNotFound.status()).toBe(404);
  });
});
