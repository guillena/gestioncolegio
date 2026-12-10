import { expect, test } from "@playwright/test";

test.describe("Barra horizontal fija inferior en Asistencias, Calificaciones e Informe Final", () => {
  test("mantiene la barra horizontal fija abajo al desplazarse en listas largas en las tres vistas", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const isMobile = test.info().project.name === "mobile";
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // Crear cuenta aislada con un curso largo (25 alumnos) y 8 contenidos en C1
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `Scroll ${tag}`,
        login: `scroll_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Scroll ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    // Crear curso con horario los martes
    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("2°");
    await page.getByLabel("División *").fill("A");
    await page.getByLabel("Materia *").fill("Geografía");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page.locator("article", { hasText: "2° A — Geografía" }).first();
    await expect(card).toBeVisible();
    await card.locator("a").first().click();
    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/asistencias$/, {
      timeout: 15000,
    });
    const cursoId = page.url().match(/\/cursos\/([^/]+)\/asistencias$/)![1];

    // Importar 25 alumnos vía API de importación del curso para generar lista vertical larga
    const alumnosPayload = Array.from({ length: 25 }, (_, i) => ({
      apellido: `Estudiante_${String(i + 1).padStart(2, "0")}`,
      nombre: `Nombre_${i + 1}`,
      documento: `540000${String(i + 1).padStart(2, "0")}`,
    }));
    const impRes = await page.request.post(
      `/api/cursos/${cursoId}/alumnos/importar`,
      {
        data: { alumnos: alumnosPayload },
      }
    );
    expect(impRes.ok()).toBeTruthy();

    if (isMobile) {
      await page.goto(`/cursos/${cursoId}/asistencias`);
      await expect(page.getByText("Estudiante_01, Nombre_1").last()).toBeVisible();
      await expect(page.getByTestId("sticky-horizontal-scrollbar")).toBeHidden();
      return;
    }

    // En desktop: probar también en ancho Full HD 1920x900 para asegurar Informe Final y Calificaciones
    await page.setViewportSize({ width: 1440, height: 800 });

    // 1. Verificar barra horizontal fija en Asistencias al desplegar todas las fechas del cuatrimestre
    await page.goto(`/cursos/${cursoId}/asistencias`);
    await page.getByTestId("toggle-todas-fechas").click();
    const barAsist = page.getByTestId("sticky-horizontal-scrollbar");
    await expect(barAsist).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 250));
    const boxAsist = await barAsist.boundingBox();
    expect(boxAsist).not.toBeNull();
    expect(boxAsist!.height).toBeGreaterThanOrEqual(18);
    expect(Math.round(boxAsist!.y + boxAsist!.height)).toBeLessThanOrEqual(800);

    // Mover la barra horizontal sincroniza el scrollLeft de la tabla
    const syncedAsist = await page.evaluate(() => {
      const barInner = document.querySelector(
        '[data-testid="sticky-horizontal-scrollbar"] > div'
      ) as HTMLElement;
      const tableWrap = document.querySelector("table")?.parentElement as HTMLElement;
      barInner.scrollLeft = 140;
      barInner.dispatchEvent(new Event("scroll"));
      return tableWrap.scrollLeft;
    });
    expect(syncedAsist).toBeGreaterThanOrEqual(120);

    // 2. Verificar barra horizontal fija en Informe Final (incluso en pantalla ancha 1920px)
    await page.setViewportSize({ width: 1920, height: 800 });
    await page.goto(`/cursos/${cursoId}/informe-final`);
    const barInf = page.getByTestId("sticky-horizontal-scrollbar");
    await expect(barInf).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 250));
    const boxInf = await barInf.boundingBox();
    expect(boxInf).not.toBeNull();
    expect(boxInf!.height).toBeGreaterThanOrEqual(18);
    expect(Math.round(boxInf!.y + boxInf!.height)).toBeLessThanOrEqual(800);

    const syncedInf = await page.evaluate(() => {
      const barInner = document.querySelector(
        '[data-testid="sticky-horizontal-scrollbar"] > div'
      ) as HTMLElement;
      const tableWrap = document.querySelector("table")?.parentElement as HTMLElement;
      barInner.scrollLeft = 150;
      barInner.dispatchEvent(new Event("scroll"));
      return tableWrap.scrollLeft;
    });
    expect(syncedInf).toBeGreaterThanOrEqual(120);

    // 3. Verificar barra horizontal fija en Calificaciones al superar el ancho disponible
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(`/cursos/${cursoId}/calificaciones`);

    // Crear 1 NAP y 6 contenidos en C1 para que la grilla supere el ancho de pantalla
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 1");
    await page.getByLabel("Descripción del nuevo NAP").fill("Eje Cartográfico");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 1");

    for (let i = 1; i <= 8; i++) {
      if (i > 1) {
        await page.getByRole("button", { name: "Agregar contenido" }).click();
      }
      await page.getByLabel("Nombre del contenido *").fill(`Actividad Evaluable ${i}`);
      await page
        .getByRole("button", { name: "Guardar contenido en la grilla" })
        .click();
      await expect(
        page.locator("th", { hasText: `Actividad Evaluable ${i}` })
      ).toBeVisible();
    }

    const barCal = page.getByTestId("sticky-horizontal-scrollbar");
    await expect(barCal).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, 250));
    const boxCal = await barCal.boundingBox();
    expect(boxCal).not.toBeNull();
    expect(boxCal!.height).toBeGreaterThanOrEqual(18);
    expect(Math.round(boxCal!.y + boxCal!.height)).toBeLessThanOrEqual(800);

    const syncedCal = await page.evaluate(() => {
      const barInner = document.querySelector(
        '[data-testid="sticky-horizontal-scrollbar"] > div'
      ) as HTMLElement;
      const tableWrap = document.querySelector("table")?.parentElement as HTMLElement;
      barInner.scrollLeft = 160;
      barInner.dispatchEvent(new Event("scroll"));
      return tableWrap.scrollLeft;
    });
    expect(syncedCal).toBeGreaterThanOrEqual(120);
  });
});
