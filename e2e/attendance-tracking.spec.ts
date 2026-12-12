import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Toma rápida de Asistencias, navegación de fechas de a 2 y total de Ausentes", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("muestra por defecto las últimas 4 fechas con flechas laterales de paso 2, botón Ver todas en la grilla y comparte alumnos con Calificaciones", async ({
    page,
  }) => {
    test.setTimeout(90000);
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

    // 1. Verificar que los botones de acción del curso en la barra superior siguen siendo iconos con tooltip (sin el ojito)
    const btnSinClase = page.getByTestId("btn-dias-sin-clase");
    const btnImportar = page.getByTestId("btn-importar-alumnos");
    const btnAgregar = page.getByTestId("btn-agregar-alumno");

    await expect(btnSinClase).toHaveText("");
    await expect(btnImportar).toHaveText("");
    await expect(btnAgregar).toHaveText("");

    await btnSinClase.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Días sin clase");
    await btnImportar.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Importar alumnos");
    await btnAgregar.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Agregar alumno");

    // Agregar alumno desde Asistencias usando el botón icono
    await btnAgregar.click();
    await page.getByLabel("Apellido *").fill(`AlTest-${tag}`);
    await page.getByLabel("Nombre *").fill("Sofía");
    await page.getByRole("button", { name: "Guardar alumno" }).click();

    await expect(
      page.locator(`text=AlTest-${tag}, Sofía >> visible=true`).first()
    ).toBeVisible();

    // 2. Barra contextual de fechas en la grilla con botón explícito "Ver todas (18)"
    const barraFechas = page.getByTestId("barra-navegacion-fechas");
    const toggleFechas = page.getByTestId("toggle-todas-fechas");
    await expect(barraFechas).toBeVisible();
    await expect(page.getByTestId("rango-fechas-asistencia")).toContainText(
      "09/06 al 30/06 (4 de 18 fechas)"
    );
    await expect(toggleFechas).toContainText("Ver todas (18)");

    if (!isMobile) {
      await expect(page.locator('[data-testid^="fecha-header-"]')).toHaveCount(4);
      await expect(page.getByTestId("header-ausentes")).toHaveText("Ausentes");
      await expect(page.getByText("Totales A/J/T")).toHaveCount(0);
      await expect(page.getByTestId("fecha-header-2026-03-03")).toHaveCount(0);

      // Flecha izquierda muestra 14 anteriores; flecha derecha deshabilitada al estar al final de C1
      const btnAnt = page.getByTestId("btn-fechas-anteriores");
      const btnSig = page.getByTestId("btn-fechas-siguientes");
      await expect(btnAnt).toBeEnabled();
      await expect(btnAnt).toContainText("14");
      await expect(btnSig).toBeDisabled();

      // Desplazar 1 clic hacia atrás (paso de a 2 fechas -> 26/05 al 16/06, quedan 12 ant y 2 sig)
      await btnAnt.click();
      await expect(page.getByTestId("rango-fechas-asistencia")).toContainText(
        "26/05 al 16/06 (4 de 18 fechas)"
      );
      await expect(btnAnt).toContainText("12");
      await expect(btnSig).toBeEnabled();
      await expect(btnSig).toContainText("2");
      await expect(page.getByTestId("btn-fechas-hoy")).toBeVisible();

      // Volver 1 clic hacia adelante (de a 2 fechas -> regresa a 09/06 al 30/06)
      await btnSig.click();
      await expect(page.getByTestId("rango-fechas-asistencia")).toContainText(
        "09/06 al 30/06 (4 de 18 fechas)"
      );
      await expect(page.getByTestId("btn-fechas-hoy")).toHaveCount(0);
    } else {
      const mobileButtons = page.locator(
        `button[aria-label^="Asistencia mobile AlTest-${tag} Sofía "]`
      );
      await expect(mobileButtons).toHaveCount(4);
      await expect(
        page.getByLabel(`Asistencia mobile AlTest-${tag} Sofía 2026-03-03`)
      ).toHaveCount(0);

      // Navegación de a 2 fechas en mobile
      const btnMobAnt = page.getByTestId("btn-mobile-fechas-anteriores");
      const btnMobSig = page.getByTestId("btn-mobile-fechas-siguientes");
      await expect(btnMobAnt).toContainText("Ant. (14)");
      await expect(btnMobSig).toBeDisabled();

      await btnMobAnt.click();
      await expect(page.getByTestId("rango-fechas-asistencia")).toContainText(
        "26/05 al 16/06 (4 de 18 fechas)"
      );
      await expect(btnMobAnt).toContainText("Ant. (12)");
      await expect(btnMobSig).toContainText("Sig. (2)");

      // Usar "Ir a hoy" para volver a la ventana inicial
      await page.getByTestId("btn-fechas-hoy").click();
      await expect(page.getByTestId("rango-fechas-asistencia")).toContainText(
        "09/06 al 30/06 (4 de 18 fechas)"
      );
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

    // Inicialmente 0 ausentes
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 0" : "0");

    // 3. Ciclar una de las 4 fechas visibles (2026-06-30): A (suma 1) -> J (vuelve a 0) -> T (sigue 0)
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

    // 4. Desplegar todas las fechas del cuatrimestre (18) desde "Ver todas (18)" y marcar "A" en la 1.ª fecha (2026-03-03)
    await toggleFechas.click();
    await expect(toggleFechas).toContainText("Ver 4 fechas");
    await expect(page.getByTestId("btn-fechas-anteriores")).toHaveCount(0);
    await expect(page.getByTestId("btn-fechas-siguientes")).toHaveCount(0);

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

    // 5. Volver a vista resumida de 4 fechas: 2026-03-03 se oculta pero Ausentes mantiene el total del cuatrimestre (1)
    await toggleFechas.click();
    await expect(toggleFechas).toContainText("Ver todas (18)");
    await expect(totalAusentesEl).toHaveText(isMobile ? "Ausentes: 1" : "1");

    // 6. Verificar que el alumno recién creado aparece automáticamente en Calificaciones y viceversa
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
