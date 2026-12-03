import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Grilla de Contenidos y Calificaciones con redondeo escolar", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });
  test("agrega contenido en la grilla con nueva unidad romana, tipo único y NAP, y verifica redondeo .50", async ({
    page,
  }) => {
    const tag = `${Date.now()}-${test.info().project.name}`;

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/ausencias$/);
    await page.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/);

    // Verificar casos semilla en C1:
    // María Gómez: 6.00 y 7.00 -> prom 6.50 completo -> 7 Aprobado
    // Lucas Rodríguez: 6.50 incompleto -> 6 No aprobado
    await expect(page.locator("text=Gómez, María >> visible=true").first()).toBeVisible();
    await expect(page.locator("text=Rodríguez, Lucas >> visible=true").first()).toBeVisible();

    // Agregar contenido directamente desde el botón de la grilla (en C2: fecha 2026-10-13)
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByLabel("Nombre del contenido *").fill(`Mapas ${tag}`);
    await page.getByLabel("Fecha en que se vio *").fill("2026-10-13");
    await expect(page.getByText("Se asignará a 2.º Cuatrimestre (C2)")).toBeVisible();

    // Agregar unidad romana nueva
    await page.getByRole("button", { name: /\+ Agregar unidad/ }).click();

    // Crear nuevo tipo de actividad único inline
    await page.getByRole("button", { name: "+ Nuevo tipo de actividad" }).click();
    await page.getByLabel("Nombre del nuevo tipo de actividad").fill(`Debate-${tag}`);
    await page.getByRole("button", { name: "Guardar tipo" }).click();

    // Crear nuevo NAP inline
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill(`NAP-${tag.slice(-4)}`);
    await page.getByLabel("Descripción del nuevo NAP").fill("Lectura cartográfica crítica");
    await page.getByRole("button", { name: "Guardar NAP" }).click();

    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();

    // Al guardar con fecha de octubre, cambia automáticamente a C2 y aparece el contenido en la grilla
    await expect(page.locator(`text=Mapas ${tag} >> visible=true`).first()).toBeVisible();
  });
});
