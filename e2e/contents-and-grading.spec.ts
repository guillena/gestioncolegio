import { expect, test } from "@playwright/test";
import { loginAsAdmin } from "./helpers/auth";

test.describe("Grilla de Contenidos, Calificación C1/C2, Intermedio y Promedio ocultable", () => {
  test("carga los 6 tipos por defecto, agrega contenido con tipo nuevo y edita contenido preservando notas", async ({
    page,
  }) => {
    test.setTimeout(60000);
    await loginAsAdmin(page);
    const tag = `${Date.now()}-${test.info().project.name}`;

    await page.goto("/cursos");
    const cursoSeed = page
      .locator("article", { hasText: "EES N.º 12" })
      .filter({ hasText: "2do 2da — Geografía" })
      .first();
    await cursoSeed.getByRole("link").click();
    await expect(page).toHaveURL(/\/asistencias$/);
    await page
      .getByRole("navigation", { name: "Secciones del curso" })
      .getByRole("link", { name: "Calificaciones", exact: true })
      .click();
    await expect(page).toHaveURL(/\/calificaciones$/);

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

    await page.getByRole("button", { name: /\+ Agregar unidad/ }).click();

    await page.getByRole("button", { name: "+ Nuevo tipo de actividad" }).click();
    await page.getByLabel("Nombre del nuevo tipo de actividad").fill(`Debate-${tag}`);
    await page.getByRole("button", { name: "Guardar tipo" }).click();

    const napCode = `NAP-${Date.now().toString().slice(-6)}-${test.info().project.name[0]}`;
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill(napCode);
    await page.getByLabel("Descripción del nuevo NAP").fill("Lectura cartográfica crítica");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText(napCode);

    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();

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
    if (test.info().project.name !== "mobile") {
      const colHeader = page.locator("th", { hasText: `Mapas ${tag}` }).first();
      await expect(colHeader).toContainText("13/10");
      await expect(colHeader).not.toContainText(`Debate-${tag}`);
      await colHeader.hover();
      const hoverCard = page.getByTestId("contenido-hover-card");
      await expect(hoverCard).toBeVisible();
      await expect(hoverCard).toContainText("13/10/2026");
      await expect(hoverCard).toContainText(`Debate-${tag}`);
      await expect(hoverCard).toContainText(napCode);
      await expect(hoverCard).toContainText("Lectura cartográfica crítica");
    } else {
      await expect(page.locator("text=13/10 >> visible=true").first()).toBeVisible();
    }
    await page
      .locator(`button[aria-label="Editar contenido Mapas ${tag}"] >> visible=true`)
      .first()
      .click();
    await expect(page.getByRole("heading", { name: "Editar contenido" })).toBeVisible();

    await page.getByLabel("Nombre del contenido *").fill(`Mapas Editado ${tag}`);
    await page.getByLabel("Tipo de actividad *").selectOption({ label: "TP Grupal" });
    await page.getByRole("button", { name: "Guardar cambios del contenido" }).click();

    await expect(
      page.locator(`text=Mapas Editado ${tag} >> visible=true`).first()
    ).toBeVisible({ timeout: 15000 });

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

  test("verifica orden Calificación -> Intermedio -> Promedio (oculto por defecto), vacíos = 0, colores TED/TEP/TEA, edición manual y recálculo al editar nota en desktop y mobile", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const isMobile = test.info().project.name === "mobile";
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // Cuenta aislada para probar C1 y C2 sin interferencias
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `Calif ${tag}`,
        login: `calif_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Calif ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("3°");
    await page.getByLabel("División *").fill("B");
    await page.getByLabel("Materia *").fill("Historia");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page.locator("article", { hasText: "3° B — Historia" }).first();
    await expect(card).toBeVisible();
    await card.locator("a").first().click();
    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/asistencias$/, {
      timeout: 15000,
    });

    const navCurso = page.getByRole("navigation", { name: "Secciones del curso" });
    await navCurso.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/);

    // Sin leyenda textual de "Notas válidas: 1 a 10..."
    await expect(page.getByText(/Notas válidas:/)).toHaveCount(0);

    // Agregar 1 alumna
    await page.getByRole("button", { name: "Agregar alumno" }).click();
    await page.getByLabel("Apellido *").fill("Álvarez");
    await page.getByLabel("Nombre *").fill("Sol");
    await page.getByRole("button", { name: "Guardar alumno" }).click();
    await expect(page.locator("text=Álvarez, Sol >> visible=true").first()).toBeVisible();

    // Crear NAP y 2 contenidos en C1
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 1");
    await page.getByLabel("Descripción del nuevo NAP").fill("Procesos americanos");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 1");

    await page.getByLabel("Nombre del contenido *").fill("Parcial 1");
    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();
    await expect(page.locator("text=Parcial 1 >> visible=true").first()).toBeVisible();

    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByLabel("Nombre del contenido *").fill("Parcial 2");
    await page.getByRole("button", { name: "Guardar contenido en la grilla" }).click();
    await expect(page.locator("text=Parcial 2 >> visible=true").first()).toBeVisible();

    // 1. Por defecto, Promedio aparece oculto y su botón es solo icono con tooltip
    const toggleBtn = page.getByTestId("toggle-promedio");
    await expect(toggleBtn).toHaveText("");
    await expect(toggleBtn).toHaveAttribute("aria-label", "Mostrar promedio");
    await toggleBtn.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Mostrar promedio");
    await expect(page.getByTestId("header-promedio-C1")).toHaveCount(0);
    await expect(
      page.locator('[data-testid^="mobile-promedio-exacto-"]')
    ).toHaveCount(0);

    // En desktop verificar encabezados iniciales y orden al mostrar promedio (y C2)
    if (!isMobile) {
      const headersOculto = await page.locator("thead th").allTextContents();
      expect(headersOculto.map((t) => t.trim())).toEqual([
        "Alumno",
        "Parcial 101/03",
        "Parcial 201/03",
        "Calificación C1",
        "Intermedio",
      ]);
    }

    // Mostrar Promedio y verificar orden Calificación -> Intermedio -> Promedio y tooltip actualizado
    await toggleBtn.click();
    await expect(toggleBtn).toHaveAttribute("aria-label", "Ocultar promedio");
    await toggleBtn.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Ocultar promedio");
    if (!isMobile) {
      const headersVisible = await page.locator("thead th").allTextContents();
      expect(headersVisible.map((t) => t.trim())).toEqual([
        "Alumno",
        "Parcial 101/03",
        "Parcial 201/03",
        "Calificación C1",
        "Intermedio",
        "Promedio",
      ]);

      // Cambiar a C2 verifica encabezado "Calificación C2"
      await page.getByRole("button", { name: /2\.º Cuatrimestre/ }).click();
      await expect(page.getByTestId("header-calificacion-C2")).toHaveText(
        "Calificación C2"
      );
      await page.getByRole("button", { name: /1\.º Cuatrimestre/ }).click();
    }

    const inputC1 = isMobile
      ? page.getByLabel("Nota mobile Álvarez Parcial 1")
      : page.getByLabel("Nota de Álvarez Sol en Parcial 1");
    const inputC2 = isMobile
      ? page.getByLabel("Nota mobile Álvarez Parcial 2")
      : page.getByLabel("Nota de Álvarez Sol en Parcial 2");
    const califInput = isMobile
      ? page.getByLabel("Calificación mobile C1 Álvarez Sol")
      : page.getByLabel("Calificación C1 de Álvarez Sol");
    const intermedioEl = page
      .locator(
        isMobile
          ? '[data-testid^="mobile-intermedio-"][data-testid$="-C1"]'
          : '[data-testid^="intermedio-"][data-testid$="-C1"]'
      )
      .first();
    const promedioEl = page
      .locator(
        isMobile
          ? '[data-testid^="mobile-promedio-exacto-"][data-testid$="-C1"]'
          : '[data-testid^="promedio-exacto-"][data-testid$="-C1"]'
      )
      .first();

    // 2. Sin ninguna nota cargada -> todo vacío / neutro
    await expect(califInput).toHaveValue("");
    await expect(califInput).toHaveAttribute("data-grade-color", "neutro");
    await expect(intermedioEl).toHaveText("—");
    await expect(intermedioEl).toHaveAttribute("data-grade-color", "neutro");
    await expect(promedioEl).toHaveText("—");
    await expect(promedioEl).toHaveAttribute("data-grade-color", "neutro");

    // 3. Cargar 8 en Parcial 1 y dejar Parcial 2 vacío -> [8, 0] -> Calificación = 0 (rojo), Intermedio = TED (rojo), Promedio = 4.00 (verde, solo número exacto)
    await inputC1.fill("8");
    await inputC1.blur();
    await expect(inputC1).toHaveValue("8.00");
    await expect(califInput).toHaveValue("0");
    await expect(califInput).toHaveAttribute("data-grade-color", "rojo");
    await expect(intermedioEl).toHaveText("TED");
    await expect(intermedioEl).toHaveAttribute("data-grade-color", "rojo");
    await expect(promedioEl).toHaveText("4.00");
    await expect(promedioEl).toHaveAttribute("data-grade-color", "verde");
    expect(
      await califInput.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(153, 27, 27)");
    expect(
      await promedioEl.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(47, 93, 10)");

    // 4. Cargar 5.5 en Parcial 2 -> [8, 5.5] -> alguna < 7 -> Calificación = 5.50 (verde), Intermedio = TEP (verde), Promedio = 6.75 (verde)
    await inputC2.fill("5.5");
    await inputC2.blur();
    await expect(inputC2).toHaveValue("5.50");
    await expect(califInput).toHaveValue("5.50");
    await expect(califInput).toHaveAttribute("data-grade-color", "verde");
    await expect(intermedioEl).toHaveText("TEP");
    await expect(intermedioEl).toHaveAttribute("data-grade-color", "verde");
    await expect(promedioEl).toHaveText("6.75");

    // 5. Cambiar Parcial 2 a 9.25 -> [8, 9.25] -> todas >= 7 -> Calificación = 9.25 (azul), Intermedio = TEA (azul), Promedio = 8.63 (azul)
    await inputC2.fill("9.25");
    await inputC2.blur();
    await expect(inputC2).toHaveValue("9.25");
    await expect(califInput).toHaveValue("9.25");
    await expect(califInput).toHaveAttribute("data-grade-color", "azul");
    await expect(intermedioEl).toHaveText("TEA");
    await expect(intermedioEl).toHaveAttribute("data-grade-color", "azul");
    await expect(promedioEl).toHaveText("8.63");
    await expect(promedioEl).toHaveAttribute("data-grade-color", "azul");
    expect(
      await califInput.evaluate((el) => window.getComputedStyle(el).color)
    ).toBe("rgb(10, 88, 168)");

    // 6. Edición manual de Calificación C1 -> poner 6 -> Calificación = 6.00 (verde, manual), Intermedio = TEP
    await califInput.fill("6");
    await califInput.blur();
    await expect(califInput).toHaveValue("6.00");
    await expect(califInput).toHaveAttribute("data-is-manual", "true");
    await expect(califInput).toHaveAttribute("data-grade-color", "verde");
    await expect(intermedioEl).toHaveText("TEP");
    await expect(intermedioEl).toHaveAttribute("data-grade-color", "verde");

    // 7. Verificar que Informe Final refleja Calificación C1 = 6 y 1° INF. INTERM = TEP
    await navCurso.getByRole("link", { name: "Informe Final", exact: true }).click();
    await expect(page).toHaveURL(/\/informe-final$/);
    if (!isMobile) {
      const filaInf = page.locator("tr", { hasText: "ÁLVAREZ, Sol" }).first();
      await expect(filaInf).toContainText("TEP");
      await expect(filaInf).toContainText("6");
    } else {
      await expect(page.locator("text=1° Cuatrim: >> visible=true").first()).toBeVisible();
      await expect(page.locator("text=(TEP) >> visible=true").first()).toBeVisible();
    }

    // 8. Volver a Calificaciones: Promedio vuelve a estar oculto por defecto, persiste 6.00 manual, y al editar una nota recalcula automáticamente
    await navCurso.getByRole("link", { name: "Calificaciones", exact: true }).click();
    await expect(page).toHaveURL(/\/calificaciones$/);
    await expect(page.getByTestId("toggle-promedio")).toHaveAttribute(
      "aria-label",
      "Mostrar promedio"
    );
    await expect(califInput).toHaveValue("6.00");
    await expect(califInput).toHaveAttribute("data-is-manual", "true");

    // Editar Parcial 1 a 3.5 -> limpia override manual y recalcula [3.5, 9.25] -> 3.50 (rojo), Intermedio = TED
    await inputC1.fill("3.5");
    await inputC1.blur();
    await expect(inputC1).toHaveValue("3.50");
    await expect(califInput).toHaveValue("3.50");
    await expect(califInput).toHaveAttribute("data-is-manual", "false");
    await expect(califInput).toHaveAttribute("data-grade-color", "rojo");
    await expect(intermedioEl).toHaveText("TED");
    await expect(intermedioEl).toHaveAttribute("data-grade-color", "rojo");
  });
});
