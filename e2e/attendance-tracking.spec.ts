import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Toma rápida de Asistencias, vista resumida de 4 fechas y total de Ausentes", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("muestra por defecto las últimas 4 fechas del cuatrimestre y solo la suma de Ausentes, permite desplegar todas las fechas para editarlas y comparte alumnos con Calificaciones", async ({
    page,
  }) => {
    const tag = `${Date.now()}-${test.info().project.name}`;
    const isMobile = test.info().project.name === "mobile";

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });

    await expect(
      page.getByRole("button", { name: /1\.º Cuatrimestre \(18 clases\)/ })
    ).toBeVisible();

    // Agregar alumno desde Asistencias
    await page.getByRole("button", { name: "Agregar alumno" }).click();
    await page.getByLabel("Apellido *").fill(`AlTest-${tag}`);
    await page.getByLabel("Nombre *").fill("Sofía");
    await page.getByRole("button", { name: "Guardar alumno" }).click();

    await expect(
      page.locator(`text=AlTest-${tag}, Sofía >> visible=true`).first()
    ).toBeVisible();

    // 1. Por defecto muestra solo 4 fechas del cuatrimestre (no las 18) y el botón para ver todas
    const toggleFechas = page.getByTestId("toggle-todas-fechas");
    await expect(toggleFechas).toContainText("Ver todas las fechas (18)");

    if (!isMobile) {
      await expect(page.locator('[data-testid^="fecha-header-"]')).toHaveCount(4);
      await expect(page.getByTestId("header-ausentes")).toHaveText("Ausentes");
      await expect(page.getByText("Totales A/J/T")).toHaveCount(0);
      // La primera fecha de marzo está oculta en la vista resumida
      await expect(page.getByTestId("fecha-header-2026-03-03")).toHaveCount(0);
    } else {
      const mobileButtons = page.locator(
        `button[aria-label^="Asistencia mobile AlTest-${tag} Sofía "]`
      );
      await expect(mobileButtons).toHaveCount(4);
      await expect(
        page.getByLabel(`Asistencia mobile AlTest-${tag} Sofía 2026-03-03`)
      ).toHaveCount(0);
    }

    const totalAusentesEl = isMobile
      ? page
          .locator("div.rounded-xl", { hasText: `AlTest-${tag}, Sofía` })
          .locator('[data-testid^="mobile-total-ausentes-"]')
          .first()
      : page
          .locator("tr", { hasText: `AlTest-${tag}, Sofía` })
          .locator('[data-testid^="total-ausentes-"]')
          .first();

    // Inicialmente 0 ausentes (sin mostrar contadores J ni T)
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 0" : "0");

    // 2. Ciclar una de las 4 fechas visibles (2026-06-30): A (suma 1) -> J (vuelve a 0) -> T (sigue 0)
    const visibleCell = isMobile
      ? page.getByLabel(`Asistencia mobile AlTest-${tag} Sofía 2026-06-30`)
      : page.getByLabel(`Asistencia AlTest-${tag} Sofía 2026-06-30`);

    await visibleCell.click();
    await expect(visibleCell).toContainText("A");
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 1" : "1");

    await visibleCell.click();
    await expect(visibleCell).toContainText("J");
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 0" : "0");

    await visibleCell.click();
    await expect(visibleCell).toContainText("T");
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 0" : "0");

    // 3. Desplegar todas las fechas del cuatrimestre (18) y marcar "A" en la 1.ª fecha (2026-03-03)
    await toggleFechas.click();
    await expect(toggleFechas).toContainText("Ver últimas 4");

    if (!isMobile) {
      await expect(page.locator('[data-testid^="fecha-header-"]')).toHaveCount(18);
    } else {
      await expect(
        page.locator(
          `button[aria-label^="Asistencia mobile AlTest-${tag} Sofía "]`
        )
      ).toHaveCount(18);
    }

    const firstDateCell = isMobile
      ? page.getByLabel(`Asistencia mobile AlTest-${tag} Sofía 2026-03-03`)
      : page.getByLabel(`Asistencia AlTest-${tag} Sofía 2026-03-03`);

    await firstDateCell.click();
    await expect(firstDateCell).toContainText("A");
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 1" : "1");

    // 4. Volver a vista resumida de 4 fechas: 2026-03-03 se oculta pero Ausentes mantiene el total del cuatrimestre (1)
    await toggleFechas.click();
    await expect(toggleFechas).toContainText("Ver todas las fechas (18)");
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 1" : "1");

    // 5. Verificar que el alumno recién creado aparece automáticamente en Calificaciones y viceversa
    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await navCurso.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/, { timeout: 15000 });
    await expect(
      page.locator(`text=AlTest-${tag}, Sofía >> visible=true`).first()
    ).toBeVisible();

    await page.getByRole("button", { name: "Agregar alumno" }).click();
    await page.getByLabel("Apellido *").fill(`CalAl-${tag}`);
    await page.getByLabel("Nombre *").fill("Mateo");
    await page.getByRole("button", { name: "Guardar alumno" }).click();
    await expect(
      page.locator(`text=CalAl-${tag}, Mateo >> visible=true`).first()
    ).toBeVisible();

    await navCurso.getByRole("link", { name: "Asistencias", exact: true }).click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });
    await expect(
      page.locator(`text=CalAl-${tag}, Mateo >> visible=true`).first()
    ).toBeVisible();

    // Compatibilidad: /cursos/[id]/ausencias redirige automáticamente a /cursos/[id]/asistencias
    const legacyUrl = page.url().replace(/\/asistencias$/, "/ausencias");
    await page.goto(legacyUrl);
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });
  });
});
