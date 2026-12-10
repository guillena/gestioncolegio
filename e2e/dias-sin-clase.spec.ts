import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Días sin clase y motivos (ausencia docente, feriado, etc.)", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("marca un día sin clase con motivo, descuenta clases efectivas sin borrar ausencias previas y permite restaurar", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const fechaObjetivo = "2026-03-03";
    const isMobile = test.info().project.name === "mobile";

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });

    // Estado inicial: 18 clases en C1; desplegar todas las fechas para operar sobre 2026-03-03
    await expect(
      page.getByRole("button", { name: /1\.º Cuatrimestre \(18 clases\)/ })
    ).toBeVisible();
    await page.getByTestId("toggle-todas-fechas").click();

    // Asegurar que Gómez, María tenga "A" en 2026-03-03 antes de marcar sin clase
    const celdaGomez = isMobile
      ? page.getByLabel(`Asistencia mobile Gómez María ${fechaObjetivo}`)
      : page.getByLabel(`Asistencia Gómez María ${fechaObjetivo}`);
    await expect(celdaGomez).toBeVisible();
    const textoInicial = (await celdaGomez.innerText()).trim();
    const marcamosA = !textoInicial.endsWith("A");
    if (marcamosA) {
      for (let intentos = 0; intentos < 4; intentos++) {
        const txt = (await celdaGomez.innerText()).trim();
        if (txt.endsWith("A")) break;
        const siguiente = txt.endsWith("J")
          ? "T"
          : txt.endsWith("T")
            ? "·"
            : "A";
        await celdaGomez.click();
        await expect(celdaGomez).toContainText(siguiente);
      }
      await expect(celdaGomez).toContainText("A");
    }

    // Marcar 2026-03-03 como "Ausencia docente"
    if (isMobile) {
      await page.getByRole("button", { name: "Días sin clase" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.getByLabel("Fecha de cursada *").selectOption(fechaObjetivo);
    } else {
      await page.getByTestId(`fecha-header-${fechaObjetivo}`).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }

    await page.getByLabel("Motivo *").selectOption("AUSENCIA_DOCENTE");
    await page.getByLabel("Observación (opcional)").fill("Licencia médica");
    await page.getByRole("button", { name: "Marcar sin clase" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Verifica descuento automático a 17 clases y bloqueo visual con "—"
    await expect(
      page.getByRole("button", { name: /1\.º Cuatrimestre \(17 clases\)/ })
    ).toBeVisible({ timeout: 10000 });

    if (isMobile) {
      await expect(
        page.locator(`[data-testid^="sin-clase-mobile-"][data-testid$="-${fechaObjetivo}"]`).first()
      ).toContainText("—");
    } else {
      await expect(page.getByTestId(`fecha-header-${fechaObjetivo}`)).toContainText("Doc.");
      await expect(
        page.locator(`[data-testid^="sin-clase-"][data-testid$="-${fechaObjetivo}"]`).first()
      ).toContainText("—");
    }

    // Verificar impacto en Informe Final (clases efectivas sugeridas pasan de 36 a 35)
    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await navCurso.getByRole("link", { name: "Informe Final", exact: true }).click();
    await expect(page).toHaveURL(/\/informe-final$/, { timeout: 15000 });
    await expect(page.getByText(/sugerido:\s*35/i)).toBeVisible();

    // Volver a Ausencias, desplegar todas las fechas y restaurar la clase
    await navCurso.getByRole("link", { name: "Asistencias", exact: true }).click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });
    await page.getByTestId("toggle-todas-fechas").click();

    if (isMobile) {
      await page.getByRole("button", { name: "Días sin clase" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.getByLabel("Fecha de cursada *").selectOption(fechaObjetivo);
    } else {
      await page.getByTestId(`fecha-header-${fechaObjetivo}`).click();
      await expect(page.getByRole("dialog")).toBeVisible();
    }

    await page.getByRole("button", { name: "Restaurar clase" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // Vuelve a 18 clases y la ausencia previa "A" reaparece intacta
    await expect(
      page.getByRole("button", { name: /1\.º Cuatrimestre \(18 clases\)/ })
    ).toBeVisible({ timeout: 10000 });
    await expect(celdaGomez).toContainText("A");

    // Limpiar la ausencia si la marcamos nosotros (A -> J -> T -> Presente)
    if (marcamosA) {
      await celdaGomez.click();
      await expect(celdaGomez).toContainText("J");
      await celdaGomez.click();
      await expect(celdaGomez).toContainText("T");
      await celdaGomez.click();
      await expect(celdaGomez).toContainText("·");
    }
  });
});
