import { expect, test } from "@playwright/test";

test.describe("Trayectoria del alumno: buscador desde Inicio, acceso desde curso y PDF", () => {
  test("clasifica adeuda, desaprobó y aprobado por cuatrimestre, permite buscar desde Inicio o entrar desde Alumnos y descarga PDF", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const isMobile = test.info().project.name === "mobile";
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // 1. Registrar cuenta aislada
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `Tray ${tag}`,
        login: `tray_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Tray ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    // 2. Crear curso y cargar 2 alumnos
    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("3°");
    await page.getByLabel("División *").fill("A");
    await page.getByLabel("Materia *").fill("Historia");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page
      .locator("article", { hasText: "3° A — Historia" })
      .first();
    await expect(card).toBeVisible();
    await card.locator("a").first().click();
    await expect(page).toHaveURL(/\/cursos\/([^/]+)\/asistencias$/, {
      timeout: 15000,
    });
    const cursoId = page.url().match(/\/cursos\/([^/]+)\/asistencias$/)![1];

    const impRes = await page.request.post(
      `/api/cursos/${cursoId}/alumnos/importar`,
      {
        data: {
          alumnos: [
            {
              apellido: "Acosta",
              nombre: "Valentina",
              documento: `501${Date.now().toString().slice(-5)}`,
            },
            {
              apellido: "Benítez",
              nombre: "Tomás",
              documento: `502${Date.now().toString().slice(-5)}`,
            },
          ],
        },
      }
    );
    expect(impRes.ok()).toBeTruthy();

    // 3. En Calificaciones, crear 1 NAP, 3 contenidos en C1 y 1 contenido en C2
    await page.goto(`/cursos/${cursoId}/calificaciones`);
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 1");
    await page
      .getByLabel("Descripción del nuevo NAP")
      .fill("Procesos históricos");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 1");

    const year = new Date().getFullYear();
    const contenidos = [
      { nombre: "Mapa Conceptual", fecha: `${year}-04-10` }, // C1 -> 8.50 (Aprobado)
      { nombre: "Evaluación Parcial", fecha: `${year}-05-10` }, // C1 -> 4.50 (Desaprobó)
      { nombre: "TP Revolución", fecha: `${year}-06-15` }, // C1 -> sin nota (Adeuda)
      { nombre: "Ensayo Contemporáneo", fecha: `${year}-09-20` }, // C2 -> sin nota (Adeuda)
    ];

    for (let i = 0; i < contenidos.length; i++) {
      if (i > 0) {
        await page.getByRole("button", { name: "Agregar contenido" }).click();
      }
      await page
        .getByLabel("Nombre del contenido *")
        .fill(contenidos[i].nombre);
      await page
        .getByLabel("Fecha en que se vio *")
        .fill(contenidos[i].fecha);
      await page
        .getByRole("button", { name: "Guardar contenido en la grilla" })
        .click();
      await expect(
        page.getByRole("button", { name: "Agregar contenido" })
      ).toBeVisible();
    }

    // Volver a C1 (el último contenido fue de C2 así que quedó seleccionado C2)
    await page.getByRole("button", { name: /1\.º Cuatrimestre/ }).click();

    // Cargar 8.50 en "Mapa Conceptual" y 4.50 en "Evaluación Parcial" para Acosta Valentina
    const inputAprob = isMobile
      ? page.getByLabel("Nota mobile Acosta Mapa Conceptual")
      : page.getByLabel("Nota de Acosta Valentina en Mapa Conceptual");
    const save1 = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.status() === 200
    );
    await inputAprob.fill("8.5");
    await inputAprob.blur();
    await save1;

    const inputDesap = isMobile
      ? page.getByLabel("Nota mobile Acosta Evaluación Parcial")
      : page.getByLabel("Nota de Acosta Valentina en Evaluación Parcial");
    const save2 = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.status() === 200
    );
    await inputDesap.fill("4.5");
    await inputDesap.blur();
    await save2;

    // 4. Camino A: Desde el Inicio -> botón "Trayectoria" -> buscar "Valentina"
    await page.goto("/");
    await page.getByTestId("inicio-btn-trayectoria").click();
    await expect(page).toHaveURL(/\/trayectoria$/, { timeout: 15000 });

    const searchInput = page.locator("#buscador-alumno-trayectoria");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("Valentina");

    const resultados = page.getByTestId("resultados-buscador-trayectoria");
    await expect(resultados).toContainText("Acosta, Valentina");
    await expect(resultados).not.toContainText("Benítez, Tomás");

    await resultados.getByRole("link", { name: /Acosta, Valentina/ }).click();
    await expect(
      page
    ).toHaveURL(/\/cursos\/[^/]+\/alumnos\/[^/]+\/trayectoria/, {
      timeout: 15000,
    });

    // Verificar encabezado requerido
    const header = page.getByTestId("trayectoria-header");
    await expect(header).toContainText("Acosta, Valentina");
    await expect(header).toContainText("3° A — Historia");
    await expect(header).toContainText(`Ciclo ${year}`);
    await expect(header).toContainText(`Colegio Tray ${tag}`);

    // Verificar clasificación de C1 y C2
    await expect(page.getByTestId("c1-adeuda")).toContainText("TP Revolución");
    await expect(page.getByTestId("c1-desaprobo")).toContainText(
      "Evaluación Parcial"
    );
    await expect(page.getByTestId("c1-desaprobo")).toContainText("4.50");
    await expect(page.getByTestId("c1-aprobado")).toContainText(
      "Mapa Conceptual"
    );
    await expect(page.getByTestId("c1-aprobado")).toContainText("8.50");

    await expect(page.getByTestId("c2-adeuda")).toContainText(
      "Ensayo Contemporáneo"
    );

    // Verificar descarga PDF
    const btnPdf = page.getByTestId("btn-descargar-trayectoria-pdf");
    await expect(btnPdf).toBeVisible();
    const pdfHref = await btnPdf.getAttribute("href");
    expect(pdfHref).toMatch(
      /^\/api\/cursos\/[^/]+\/alumnos\/[^/]+\/trayectoria\/pdf$/
    );

    const pdfRes = await page.request.get(pdfHref!);
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");

    // 5. Camino B: Entrar a la trayectoria desde la lista de alumnos del curso
    await page.goto(`/cursos/${cursoId}/alumnos`);
    const listaActivos = page.getByTestId("lista-alumnos-activos");
    await expect(listaActivos).toBeVisible();
    await listaActivos
      .getByRole("link", { name: "Ver trayectoria de Benítez, Tomás" })
      .click();

    await expect(page.getByTestId("trayectoria-header")).toContainText(
      "Benítez, Tomás"
    );
    // Benítez Tomás adeuda los 3 contenidos de C1
    await expect(page.getByTestId("c1-adeuda")).toContainText(
      "Mapa Conceptual"
    );
    await expect(page.getByTestId("c1-adeuda")).toContainText(
      "Evaluación Parcial"
    );
    await expect(page.getByTestId("c1-adeuda")).toContainText("TP Revolución");

    // En desktop verificar también que el ítem "Trayectoria" del menú lateral está visible
    if (!isMobile) {
      await expect(
        page
          .getByTestId("sidebar")
          .getByRole("link", { name: "Trayectoria" })
      ).toBeVisible();
    }
  });
});
