import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Inicio operativo: acceso rápido por curso y clases de hoy", () => {
  test("muestra Clases de hoy en martes, oculta en domingo, filtra por ciclo/colegio y navega en 1 clic", async ({
    page,
  }) => {
    test.setTimeout(60000);

    // 1. Fijar reloj en un MARTES (2026-03-10 15:00 ART) antes de cargar /
    await page.clock.setFixedTime(new Date("2026-03-10T18:00:00Z"));
    await loginAsAdmin(page);
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Inicio", level: 1 })).toBeVisible();
    await expect(page.getByLabel("Filtrar inicio por ciclo lectivo")).toBeVisible();
    await expect(page.getByLabel("Filtrar inicio por colegio")).toBeVisible();

    // Sección "Clases de hoy" visible con el curso semilla de los martes (15:15–17:15)
    const hoySection = page.getByTestId("clases-de-hoy");
    await expect(hoySection).toBeVisible();
    await expect(hoySection).toContainText("2do 2da — Geografía");
    await expect(hoySection).toContainText("15:15–17:15");

    // Sección "Tus cursos" con los 3 accesos directos y sin botones CRUD de editar/eliminar
    const tusCursos = page.getByTestId("tus-cursos");
    await expect(tusCursos).toBeVisible();
    const cursoRow = tusCursos
      .locator("article", { hasText: "2do 2da — Geografía" })
      .first();
    await expect(cursoRow.getByRole("link", { name: "Asistencias" })).toBeVisible();
    await expect(cursoRow.getByRole("link", { name: "Calificaciones" })).toBeVisible();
    await expect(cursoRow.getByRole("link", { name: "Informe" })).toBeVisible();
    await expect(cursoRow.getByRole("button", { name: /Editar|Eliminar/ })).toHaveCount(0);

    // Navegación en 1 clic a Asistencias
    await hoySection.getByRole("link", { name: "Asistencias" }).first().click();
    await expect(page).toHaveURL(/\/cursos\/.+\/asistencias$/, { timeout: 15000 });

    // Volver a / desde el enlace "Volver al inicio" del encabezado del curso y navegar en 1 clic a Calificaciones
    await page.getByRole("link", { name: /Volver al inicio/ }).click();
    await expect(page).toHaveURL(/\/$/, { timeout: 15000 });
    await page
      .getByTestId("tus-cursos")
      .locator("article", { hasText: "2do 2da — Geografía" })
      .first()
      .getByRole("link", { name: "Calificaciones" })
      .click();
    await expect(page).toHaveURL(/\/cursos\/.+\/calificaciones$/, { timeout: 15000 });

    // Volver a / y navegar en 1 clic a Informe Final
    await page.goto("/");
    await page
      .getByTestId("tus-cursos")
      .locator("article", { hasText: "2do 2da — Geografía" })
      .first()
      .getByRole("link", { name: "Informe" })
      .click();
    await expect(page).toHaveURL(/\/cursos\/.+\/informe-final$/, { timeout: 15000 });

    // 2. Fijar reloj en un DOMINGO (2026-03-08 15:00 ART): "Clases de hoy" se oculta
    await page.clock.setFixedTime(new Date("2026-03-08T18:00:00Z"));
    await page.goto("/");
    await expect(page.getByTestId("clases-de-hoy")).toHaveCount(0);
    await expect(page.getByTestId("tus-cursos")).toContainText("2do 2da — Geografía");

    // 3. Filtrar por colegio específico
    await page
      .getByLabel("Filtrar inicio por colegio")
      .selectOption({ label: "EES N.º 12" });
    await expect(page.getByTestId("tus-cursos")).toContainText("2do 2da — Geografía");
  });
});
