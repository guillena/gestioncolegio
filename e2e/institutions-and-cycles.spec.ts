import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("CRUD completo y orden de vistas (Colegios, Ciclos, Docentes y Cursos)", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });
  test("muestra listado arriba y creación abajo, iguala botones de curso y valida edición/borrado completo", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}-${test.info().project.name}`;
    const anio =
      2050 + (test.info().project.name === "mobile" ? 1 : 0) + (Date.now() % 30);

    // Helper: verifica que items-list esté visualmente arriba de create-card
    const assertListAboveCreate = async () => {
      const listBox = await page.getByTestId("items-list").boundingBox();
      const createBox = await page.getByTestId("create-card").boundingBox();
      expect(listBox).not.toBeNull();
      expect(createBox).not.toBeNull();
      expect(listBox!.y).toBeLessThan(createBox!.y);
    };

    // 1. Colegios: orden + colapsar/ampliar menú en desktop + alta + edición
    await page.goto("/colegios");
    if (test.info().project.name === "desktop") {
      const sidebar = page.getByTestId("sidebar");
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
      await page.getByLabel("Colapsar menú").click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "true");
      await page.getByLabel("Ampliar menú").click();
      await expect(sidebar).toHaveAttribute("data-collapsed", "false");
    }
    await assertListAboveCreate();
    await page.getByLabel("Nombre del colegio o institución *").fill(`Col-${tag}`);
    await page.getByRole("button", { name: "Agregar colegio" }).click();
    await expect(page.getByText(`Col-${tag}`)).toBeVisible({ timeout: 15000 });

    await page.getByLabel(`Editar colegio Col-${tag}`).click();
    await page.getByLabel("Editar nombre del colegio").fill(`ColEdit-${tag}`);
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText(`ColEdit-${tag}`)).toBeVisible();

    // 2. Ciclos Lectivos: orden + alta + edición
    await page.goto("/ciclos");
    await assertListAboveCreate();
    await page.getByLabel("Año del ciclo lectivo *").fill(String(anio));
    await page.getByLabel("1.º Cuatrimestre — Inicio *").fill(`${anio}-03-01`);
    await page.getByLabel("1.º Cuatrimestre — Fin *").fill(`${anio}-07-01`);
    await page.getByLabel("2.º Cuatrimestre — Inicio *").fill(`${anio}-08-01`);
    await page.getByLabel("2.º Cuatrimestre — Fin *").fill(`${anio}-12-01`);
    await page.getByRole("button", { name: "Crear ciclo lectivo" }).click();
    await expect(page.getByText(`Ciclo Lectivo ${anio}`)).toBeVisible();

    await page.getByLabel(`Editar Ciclo Lectivo ${anio}`).click();
    await page.getByLabel("Editar C1 Fin").fill(`${anio}-07-10`);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByTestId(`ciclo-card-${anio}`)).toContainText(`10/07/${anio}`);

    // 3. Docentes: orden + alta + edición + eliminación
    await page.goto("/docentes");
    await assertListAboveCreate();
    await page.getByLabel("Apellido *").fill(`Doc-${tag}`);
    await page.getByLabel("Nombre *").fill("Elena");
    await page.getByRole("button", { name: "Agregar docente" }).click();
    await expect(page.getByText(`Doc-${tag}, Elena`)).toBeVisible();

    await page.getByLabel(`Editar docente Doc-${tag}, Elena`).click();
    await page.getByLabel("Editar nombre del docente").fill("Elena María");
    await page.getByRole("button", { name: "Guardar" }).click();
    await expect(page.getByText(`Doc-${tag}, Elena María`)).toBeVisible();

    await page.getByLabel(`Eliminar docente Doc-${tag}, Elena María`).click();
    await page.getByLabel(`Confirmar eliminar docente Doc-${tag}, Elena María`).click();
    await expect(page.getByText(`Doc-${tag}, Elena María`)).toHaveCount(0);

    // 4. Cursos: orden + alta + igualdad visual Ausencias/Calificaciones + edición + bloqueo de colegio/ciclo + borrado
    await page.goto("/cursos");
    await assertListAboveCreate();
    await page.getByLabel("Colegio / Institución *").selectOption({ label: `ColEdit-${tag}` });
    await page.getByLabel("Ciclo lectivo *").selectOption({ label: `Ciclo ${anio}` });
    await page.getByLabel("Año escolar *").fill("2do");
    await page.getByLabel("División *").fill("2da");
    await page.getByLabel("Materia *").fill("Geografía");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page.locator("article", { hasText: `ColEdit-${tag}` });
    await expect(card).toContainText("2do 2da — Geografía");

    // Verificar que Ausencias y Calificaciones tienen exactamente las mismas clases visuales
    const ausClass = await card.getByRole("link", { name: "Ausencias" }).getAttribute("class");
    const calClass = await card.getByRole("link", { name: "Calificaciones" }).getAttribute("class");
    expect(ausClass).toBe(calClass);

    // Editar curso
    await card.getByLabel("Editar curso 2do 2da — Geografía").click();
    await card.getByLabel("Editar materia del curso").fill("Geografía Urbana");
    await card.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(card).toContainText("2do 2da — Geografía Urbana");

    // Verificar que NO se puede borrar el colegio mientras tiene curso
    await page.goto("/colegios");
    await page.getByLabel(`Eliminar colegio ColEdit-${tag}`).click();
    await page.getByLabel(`Confirmar eliminar colegio ColEdit-${tag}`).click();
    await expect(
      page.locator('[role="alert"]:not(#__next-route-announcer__)')
    ).toContainText("curso asociado");

    // Borrar el curso
    await page.goto("/cursos");
    const cardToDel = page.locator("article", { hasText: `ColEdit-${tag}` });
    await cardToDel.getByLabel("Eliminar curso 2do 2da — Geografía Urbana").click();
    await cardToDel.getByLabel("Confirmar eliminar curso 2do 2da — Geografía Urbana").click();
    await expect(page.locator("article", { hasText: `ColEdit-${tag}` })).toHaveCount(0);

    // Ahora sí se pueden borrar el colegio y el ciclo lectivo sin cursos
    await page.goto("/colegios");
    await page.getByLabel(`Eliminar colegio ColEdit-${tag}`).click();
    await page.getByLabel(`Confirmar eliminar colegio ColEdit-${tag}`).click();
    await expect(page.getByText(`ColEdit-${tag}`)).toHaveCount(0);

    await page.goto("/ciclos");
    await page.getByLabel(`Eliminar Ciclo Lectivo ${anio}`).click();
    await page.getByLabel(`Confirmar eliminar Ciclo Lectivo ${anio}`).click();
    await expect(page.getByText(`Ciclo Lectivo ${anio}`)).toHaveCount(0);
  });
});
