import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Toma rápida de Ausencias y alta compartida de Alumnos", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });
  test("auto-genera martes de C1, marca A/J/T en 1 clic y agrega alumno visible en Calificaciones", async ({
    page,
  }) => {
    const tag = `${Date.now()}-${test.info().project.name}`;

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });

    await expect(page.getByRole("button", { name: /1\.º Cuatrimestre \(18 clases\)/ })).toBeVisible();

    // Agregar alumno desde Ausencias
    await page.getByRole("button", { name: "Agregar alumno" }).click();
    await page.getByLabel("Apellido *").fill(`AlTest-${tag}`);
    await page.getByLabel("Nombre *").fill("Sofía");
    await page.getByRole("button", { name: "Guardar alumno" }).click();

    await expect(page.locator(`text=AlTest-${tag}, Sofía >> visible=true`).first()).toBeVisible();

    // Clic 1 -> Ausente (A), Clic 2 -> Justificada (J), Clic 3 -> Tarde (T)
    const isMobile = test.info().project.name === "mobile";
    const cellBtn = isMobile
      ? page.getByLabel(`Asistencia mobile AlTest-${tag} Sofía 2026-03-03`)
      : page.getByLabel(`Asistencia AlTest-${tag} Sofía 2026-03-03`);

    await cellBtn.click();
    await expect(cellBtn).toContainText("A");
    await cellBtn.click();
    await expect(cellBtn).toContainText("J");
    await cellBtn.click();
    await expect(cellBtn).toContainText("T");

    // Verificar que el alumno recién creado aparece automáticamente en Calificaciones
    await page.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/, { timeout: 15000 });
    await expect(page.locator(`text=AlTest-${tag}, Sofía >> visible=true`).first()).toBeVisible();

    // Y viceversa: agregar un alumno desde Calificaciones debe aparecer automáticamente en Ausencias
    await page.getByRole("button", { name: "Agregar alumno" }).click();
    await page.getByLabel("Apellido *").fill(`CalAl-${tag}`);
    await page.getByLabel("Nombre *").fill("Mateo");
    await page.getByRole("button", { name: "Guardar alumno" }).click();
    await expect(page.locator(`text=CalAl-${tag}, Mateo >> visible=true`).first()).toBeVisible();

    await page.getByRole("link", { name: "Asistencias", exact: true }).click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });
    await expect(page.locator(`text=CalAl-${tag}, Mateo >> visible=true`).first()).toBeVisible();

    // Compatibilidad: /cursos/[id]/ausencias redirige automáticamente a /cursos/[id]/asistencias
    const legacyUrl = page.url().replace(/\/asistencias$/, "/ausencias");
    await page.goto(legacyUrl);
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });
  });
});
