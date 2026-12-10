import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Exportación de curso a Excel (.xlsx)", () => {
  test("bloquea descarga sin sesión con 401, muestra botón en CursoHeader y descarga .xlsx válido", async ({
    page,
    request,
  }) => {
    // 1. Sin sesión -> 401
    const unauth = await request.get("/api/cursos/cualquier-id/excel");
    expect(unauth.status()).toBe(401);

    // 2. Con sesión -> entrar al curso semilla
    await loginAsAdmin(page);
    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });

    // Botón visible en Asistencias
    const btnExcel = page.getByTestId("btn-descargar-excel");
    await expect(btnExcel).toBeVisible();
    await expect(btnExcel).toContainText("Descargar Excel");
    const excelHref = await btnExcel.getAttribute("href");
    expect(excelHref).toMatch(/^\/api\/cursos\/.+\/excel$/);

    // También visible en Calificaciones e Informe Final
    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await navCurso.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/, { timeout: 15000 });
    await expect(page.getByTestId("btn-descargar-excel")).toBeVisible();

    await navCurso.getByRole("link", { name: "Informe Final", exact: true }).click();
    await expect(page).toHaveURL(/\/informe-final$/, { timeout: 15000 });
    await expect(page.getByTestId("btn-descargar-excel")).toBeVisible();

    // Verificar descarga HTTP 200, Content-Type .xlsx y firma ZIP válida ("PK")
    const res = await page.request.get(excelHref!);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain(
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    expect(res.headers()["content-disposition"]).toContain(".xlsx");
    const body = await res.body();
    expect(body.subarray(0, 2).toString("utf8")).toBe("PK");
    expect(body.length).toBeGreaterThan(2000);
  });
});
