import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Catálogo de materias comunes de secundaria argentina en Cursos", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("despliega listado común, filtra sin tildes, selecciona en 1 clic y permite materia personalizada en edición", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}-${test.info().project.name}`;
    const divisionUnica = `M-${tag.slice(-6)}`;

    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // 1. Abrir el catálogo completo desde el botón desplegable
    await dialog.getByLabel("Mostrar materias sugeridas").click();
    const listbox = dialog.getByRole("listbox", { name: "Materias sugeridas" });
    await expect(listbox).toBeVisible();
    await expect(listbox.locator('[role="option"]')).toHaveCount(24);
    await expect(listbox.getByRole("option", { name: "Biología" })).toBeVisible();
    await expect(
      listbox.getByRole("option", { name: "Construcción de la Ciudadanía" })
    ).toBeVisible();

    // 2. Filtrar escribiendo sin tilde ("fisicoquimica") y elegir "Fisicoquímica"
    const inputMateria = dialog.getByLabel("Materia *");
    await inputMateria.fill("fisicoquimica");
    await expect(listbox).toBeVisible();
    await listbox.getByRole("button", { name: "Fisicoquímica" }).click();
    await expect(inputMateria).toHaveValue("Fisicoquímica");
    await expect(listbox).toHaveCount(0);

    await dialog.getByLabel("Año escolar *").fill("3ro");
    await dialog.getByLabel("División *").fill(divisionUnica);
    await dialog.getByRole("button", { name: "Crear curso" }).click();
    await expect(dialog).toHaveCount(0);

    const card = page.locator("article", { hasText: `3ro ${divisionUnica}` });
    await expect(card).toContainText(`3ro ${divisionUnica} — Fisicoquímica`, {
      timeout: 15000,
    });

    // 3. Editar el curso ingresando una materia personalizada fuera del catálogo
    await card.getByLabel(`Editar curso 3ro ${divisionUnica} — Fisicoquímica`).click();
    await expect(dialog).toBeVisible();
    await dialog.getByLabel("Materia *").fill("Sistemas Tecnológicos III");
    await expect(
      dialog.getByRole("listbox", { name: "Materias sugeridas" })
    ).toHaveCount(0);
    await dialog.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(dialog).toHaveCount(0);

    await expect(card).toContainText(
      `3ro ${divisionUnica} — Sistemas Tecnológicos III`,
      { timeout: 15000 }
    );

    // 4. Limpieza del curso creado
    await card
      .getByLabel(`Eliminar curso 3ro ${divisionUnica} — Sistemas Tecnológicos III`)
      .click();
    await card
      .getByLabel(
        `Confirmar eliminar curso 3ro ${divisionUnica} — Sistemas Tecnológicos III`
      )
      .click();
    await expect(page.locator("article", { hasText: `3ro ${divisionUnica}` })).toHaveCount(
      0
    );
  });
});
