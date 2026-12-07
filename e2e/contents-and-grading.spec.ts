import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Grilla de Contenidos y Calificaciones con redondeo escolar", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });

  test("carga los 6 tipos por defecto, agrega contenido con tipo nuevo, edita contenido preservando notas y verifica redondeo .50", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const tag = `${Date.now()}-${test.info().project.name}`;

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/);
    await page.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/);

    // Verificar casos semilla en C1:
    await expect(page.locator("text=Gómez, María >> visible=true").first()).toBeVisible();
    await expect(page.locator("text=Rodríguez, Lucas >> visible=true").first()).toBeVisible();

    // 1. Abrir formulario de alta de contenido y comprobar los 6 tipos de actividad por defecto
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    const selectTipo = page.getByLabel("Tipo de actividad *");
    const opcionesTexto = await selectTipo.locator("option").allTextContents();
    expect(opcionesTexto.slice(0, 6)).toEqual([
      "Actividad de clase",
      "TP individual",
      "TP Grupal",
      "Lección",
      "Evaluación",
      "Otros",
    ]);

    await page.getByLabel("Nombre del contenido *").fill(`Mapas ${tag}`);
    await page.getByLabel("Fecha en que se vio *").fill("2026-10-13");
    await expect(page.getByText("Se asignará a 2.º Cuatrimestre (C2)")).toBeVisible();

    // Agregar unidad romana nueva
    await page.getByRole("button", { name: /\+ Agregar unidad/ }).click();

    // Crear nuevo tipo de actividad único inline (como ahora)
    await page.getByRole("button", { name: "+ Nuevo tipo de actividad" }).click();
    await page.getByLabel("Nombre del nuevo tipo de actividad").fill(`Debate-${tag}`);
    await page.getByRole("button", { name: "Guardar tipo" }).click();

    // Crear nuevo NAP inline
    const napCode = `NAP-${Date.now().toString().slice(-6)}-${test.info().project.name[0]}`;
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill(napCode);
    await page.getByLabel("Descripción del nuevo NAP").fill("Lectura cartográfica crítica");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText(napCode);

    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();

    // Al guardar con fecha de octubre, cambia automáticamente a C2 y aparece el contenido en la grilla
    await expect(page.locator(`text=Mapas ${tag} >> visible=true`).first()).toBeVisible({
      timeout: 15000,
    });

    // 2. Cargar una nota en el nuevo contenido para verificar que la edición la preserva en BD
    const inputNota =
      test.info().project.name === "mobile"
        ? page.getByLabel(`Nota mobile Gómez Mapas ${tag}`)
        : page.getByLabel(`Nota de Gómez María en Mapas ${tag}`);
    await inputNota.fill("8.5");
    await inputNota.blur();
    await expect(inputNota).toHaveValue("8.50", { timeout: 10000 });

    // 3. Editar el contenido existente cambiando nombre y tipo a "TP Grupal"
    // En desktop la columna muestra únicamente el nombre; al pararse encima se despliega la tarjeta con detalles y acciones
    if (test.info().project.name !== "mobile") {
      const colHeader = page.locator("th", { hasText: `Mapas ${tag}` }).first();
      await expect(colHeader).not.toContainText(`Debate-${tag}`);
      await colHeader.hover();
      const hoverCard = page.getByTestId("contenido-hover-card");
      await expect(hoverCard).toBeVisible();
      await expect(hoverCard).toContainText("13/10/2026");
      await expect(hoverCard).toContainText(`Debate-${tag}`);
      await expect(hoverCard).toContainText(napCode);
      await expect(hoverCard).toContainText("Lectura cartográfica crítica");
    }
    await page
      .locator(`button[aria-label="Editar contenido Mapas ${tag}"] >> visible=true`)
      .first()
      .click();
    await expect(page.getByRole("heading", { name: "Editar contenido" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "+ Nuevo tipo de actividad" })
    ).toBeVisible();

    const opcionesEdicion = await page
      .getByLabel("Tipo de actividad *")
      .locator("option")
      .allTextContents();
    expect(opcionesEdicion.slice(0, 6)).toEqual([
      "Actividad de clase",
      "TP individual",
      "TP Grupal",
      "Lección",
      "Evaluación",
      "Otros",
    ]);

    await page.getByLabel("Nombre del contenido *").fill(`Mapas Editado ${tag}`);
    await page.getByLabel("Tipo de actividad *").selectOption({ label: "TP Grupal" });
    await page.getByRole("button", { name: "Guardar cambios del contenido" }).click();

    await expect(
      page.locator(`text=Mapas Editado ${tag} >> visible=true`).first()
    ).toBeVisible({ timeout: 15000 });
    if (test.info().project.name !== "mobile") {
      const colHeaderEditado = page
        .locator("th", { hasText: `Mapas Editado ${tag}` })
        .first();
      await expect(colHeaderEditado).not.toContainText("TP Grupal");
      await colHeaderEditado.hover();
      await expect(page.getByTestId("contenido-hover-card")).toContainText(
        "TP Grupal"
      );
    } else {
      await expect(page.locator("text=TP Grupal >> visible=true").first()).toBeVisible();
    }

    // Confirmar que la nota cargada (8.50) se conservó intacta tras editar el contenido
    const inputNotaTrasEdicion =
      test.info().project.name === "mobile"
        ? page.getByLabel(`Nota mobile Gómez Mapas Editado ${tag}`)
        : page.getByLabel(`Nota de Gómez María en Mapas Editado ${tag}`);
    await expect(inputNotaTrasEdicion).toHaveValue("8.50");

    // 4. Limpieza del contenido de prueba
    if (test.info().project.name !== "mobile") {
      await page
        .locator("th", { hasText: `Mapas Editado ${tag}` })
        .first()
        .hover();
    }
    await page
      .locator(
        `button[aria-label="Eliminar contenido Mapas Editado ${tag}"] >> visible=true`
      )
      .first()
      .click();
    await expect(
      page.locator(`text=Mapas Editado ${tag} >> visible=true`)
    ).toHaveCount(0);
  });

  test("aplica colores por rango (< 4 rojo, 4 a < 7 verde, 7 a 10 azul y vacío neutro) en desktop y mobile", async ({
    page,
  }) => {
    test.setTimeout(60000);
    const isMobile = test.info().project.name === "mobile";
    const tag = `col-${Date.now()}-${test.info().project.name}`;
    const nombreCont = `Color ${tag}`;

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/);
    await page.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/);

    // Leyenda de referencia cromática visible
    await expect(page.getByText("< 4 rojo")).toBeVisible();
    await expect(page.getByText("4 a < 7 verde")).toBeVisible();
    await expect(page.getByText("7 a 10 azul")).toBeVisible();

    // Crear contenido temporal en C2 para probar los 4 estados sobre Rodríguez, Lucas (sin notas en C2)
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByLabel("Nombre del contenido *").fill(nombreCont);
    await page.getByLabel("Fecha en que se vio *").fill("2026-10-20");
    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();
    await expect(page.locator(`text=${nombreCont} >> visible=true`).first()).toBeVisible({
      timeout: 15000,
    });

    const inputLucas = isMobile
      ? page.getByLabel(`Nota mobile Rodríguez ${nombreCont}`)
      : page.getByLabel(`Nota de Rodríguez Lucas en ${nombreCont}`);

    const containerLucas = isMobile
      ? page
          .locator("div.rounded-xl", { hasText: "Rodríguez, Lucas" })
          .filter({ has: inputLucas })
          .first()
      : page.locator("tr", { hasText: "Rodríguez, Lucas" }).first();

    const notaFinalLucas = containerLucas
      .locator(
        isMobile
          ? '[data-testid^="mobile-nota-final-"][data-testid$="-C2"]'
          : '[data-testid^="nota-final-"][data-testid$="-C2"]'
      )
      .first();
    const promLucas = containerLucas
      .locator(
        isMobile
          ? '[data-testid^="mobile-promedio-exacto-"][data-testid$="-C2"]'
          : '[data-testid^="promedio-exacto-"][data-testid$="-C2"]'
      )
      .first();

    // 1. Vacío -> neutro
    await expect(inputLucas).toHaveAttribute("data-grade-color", "neutro");
    await expect(notaFinalLucas).toHaveAttribute("data-grade-color", "neutro");
    await expect(promLucas).toHaveAttribute("data-grade-color", "neutro");

    // 2. Valor entre 0 y 4 no inclusive (2.50) -> rojo rgb(153, 27, 27)
    await inputLucas.fill("2.5");
    await inputLucas.blur();
    await expect(inputLucas).toHaveValue("2.50", { timeout: 10000 });
    await expect(inputLucas).toHaveAttribute("data-grade-color", "rojo");
    await expect(notaFinalLucas).toHaveAttribute("data-grade-color", "rojo");
    await expect(promLucas).toHaveAttribute("data-grade-color", "rojo");
    expect(
      await inputLucas.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(153, 27, 27)");
    expect(
      await notaFinalLucas.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(153, 27, 27)");

    // 3. Valor entre 4 inclusive y 7 no inclusive (4.00) -> verde rgb(47, 93, 10), sigue "No aprobado"
    await inputLucas.fill("4");
    await inputLucas.blur();
    await expect(inputLucas).toHaveValue("4.00", { timeout: 10000 });
    await expect(inputLucas).toHaveAttribute("data-grade-color", "verde");
    await expect(notaFinalLucas).toHaveAttribute("data-grade-color", "verde");
    await expect(promLucas).toHaveAttribute("data-grade-color", "verde");
    await expect(containerLucas.getByText("No aprobado")).toBeVisible();
    expect(
      await inputLucas.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(47, 93, 10)");
    expect(
      await notaFinalLucas.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(47, 93, 10)");

    // 4. Valor entre 7 inclusive y 10 inclusive (7.00) -> azul rgb(10, 88, 168), pasa a "Aprobado"
    await inputLucas.fill("7");
    await inputLucas.blur();
    await expect(inputLucas).toHaveValue("7.00", { timeout: 10000 });
    await expect(inputLucas).toHaveAttribute("data-grade-color", "azul");
    await expect(notaFinalLucas).toHaveAttribute("data-grade-color", "azul");
    await expect(promLucas).toHaveAttribute("data-grade-color", "azul");
    await expect(containerLucas.getByText("Aprobado")).toBeVisible();
    expect(
      await inputLucas.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(10, 88, 168)");
    expect(
      await notaFinalLucas.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(10, 88, 168)");

    // Limpieza del contenido temporal
    if (!isMobile) {
      await page.locator("th", { hasText: nombreCont }).first().hover();
    }
    await page
      .locator(`button[aria-label="Eliminar contenido ${nombreCont}"] >> visible=true`)
      .first()
      .click();
    await expect(page.locator(`text=${nombreCont} >> visible=true`)).toHaveCount(0);
  });
});
