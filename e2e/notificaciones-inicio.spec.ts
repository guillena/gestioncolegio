import { expect, test } from "@playwright/test";

test.describe("Notificaciones configurables en el Inicio", () => {
  test("detecta ausentes seguidos recientes y calificaciones pendientes, y respeta cambios en Configuración", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // 1. Registrar cuenta aislada
    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `Notif ${tag}`,
        login: `notif_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Notif ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    // 2. Crear un curso (Martes por defecto) y cargar 2 alumnos
    await page.goto("/cursos");
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("4°");
    await page.getByLabel("División *").fill("A");
    await page.getByLabel("Materia *").fill("Física");
    await page.getByRole("button", { name: "Crear curso" }).click();

    const card = page.locator("article", { hasText: "4° A — Física" }).first();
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
              apellido: "Pérez",
              nombre: "Juan",
              documento: `481${Date.now().toString().slice(-5)}`,
            },
            {
              apellido: "Gómez",
              nombre: "Ana",
              documento: `482${Date.now().toString().slice(-5)}`,
            },
          ],
        },
      }
    );
    expect(impRes.ok()).toBeTruthy();

    // 3. En 2.º Cuatrimestre de Asistencias, marcar las últimas 4 fechas efectivas <= hoy como AUSENTE para Pérez, Juan
    await page.goto(`/cursos/${cursoId}/asistencias`);
    const btnC2 = page.getByRole("button", { name: /2\.º Cuatrimestre/ });
    if (await btnC2.isVisible()) {
      await btnC2.click();
    }

    const hoyArgentina = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Argentina/Buenos_Aires",
    }).format(new Date());

    const isMobile = test.info().project.name === "mobile";
    const ariaPrefix = isMobile
      ? "Asistencia mobile Pérez Juan "
      : "Asistencia Pérez Juan ";

    // Obtener las últimas 4 fechas de clase <= hoy desde los botones visibles
    const botonesPerez = page.locator(`button[aria-label^="${ariaPrefix}"]`);
    await expect(botonesPerez.first()).toBeVisible();
    const totalBotones = await botonesPerez.count();

    const indicesHastaHoy: number[] = [];
    for (let i = 0; i < totalBotones; i++) {
      const label = await botonesPerez.nth(i).getAttribute("aria-label");
      const fechaMatch = label?.match(/(\d{4}-\d{2}-\d{2})$/);
      if (fechaMatch && fechaMatch[1] <= hoyArgentina) {
        indicesHastaHoy.push(i);
      }
    }
    expect(indicesHastaHoy.length).toBeGreaterThanOrEqual(4);
    const ultimos4 = indicesHastaHoy.slice(-4);

    for (const idx of ultimos4) {
      const btn = botonesPerez.nth(idx);
      const saveDone = page.waitForResponse(
        (res) =>
          res.request().method() === "POST" &&
          res.url().includes(`/cursos/${cursoId}/asistencias`) &&
          res.status() === 200
      );
      await btn.click(); // PRESENTE -> AUSENTE ("A")
      await saveDone;
      await expect(btn).toContainText("A");
    }

    // 4. En Calificaciones, crear 1 NAP y 3 contenidos con fecha <= hoy sin calificar
    await page.goto(`/cursos/${cursoId}/calificaciones`);
    await page.getByRole("button", { name: "Agregar contenido" }).click();
    await page.getByRole("button", { name: "+ Nuevo NAP" }).click();
    await page.getByLabel("Código del nuevo NAP").fill("NAP 1");
    await page.getByLabel("Descripción del nuevo NAP").fill("Cinemática");
    await page.getByRole("button", { name: "Guardar NAP" }).click();
    await expect(page.getByLabel("NAP *")).toContainText("NAP 1");

    const year = hoyArgentina.slice(0, 4);
    const fechasContenidos = [
      `${year}-04-10`,
      `${year}-04-20`,
      `${year}-05-05`,
    ];

    for (let i = 0; i < fechasContenidos.length; i++) {
      if (i > 0) {
        await page.getByRole("button", { name: "Agregar contenido" }).click();
      }
      await page.getByLabel("Nombre del contenido *").fill(`TP Física ${i + 1}`);
      await page.getByLabel("Fecha en que se vio *").fill(fechasContenidos[i]);
      await page
        .getByRole("button", { name: "Guardar contenido en la grilla" })
        .click();
      await expect(
        page.getByRole("button", { name: "Agregar contenido" })
      ).toBeVisible();
    }

    // 5. Verificar en el Inicio (/) que aparecen las notificaciones de ausencias (Pérez, Juan) y calificaciones (ambos alumnos)
    await page.goto("/");
    const cardNotif = page.getByTestId("card-notificaciones");
    await expect(cardNotif).toBeVisible();
    await expect(cardNotif).toContainText("Pérez, Juan");
    await expect(cardNotif).toContainText("4 ausentes seguidos");
    await expect(cardNotif).toContainText("Gómez, Ana");
    await expect(cardNotif).toContainText("3 calificaciones sin calificar");

    // 6. Ir a Configurar alertas desde el card, subir mínimo de ausencias a 5 y desactivar calificaciones
    await cardNotif.getByRole("link", { name: "Configurar alertas" }).click();
    await expect(page).toHaveURL(/\/configuracion/, { timeout: 15000 });

    await page
      .getByLabel("Mínimo de ausentes seguidos para avisar:")
      .fill("5");
    await page
      .getByLabel("Avisar cuando un alumno tiene calificaciones sin cargar")
      .uncheck();
    await page.getByRole("button", { name: "Guardar preferencias" }).click();
    await expect(
      page.getByText("Preferencias guardadas correctamente.")
    ).toBeVisible();

    // 7. Volver al Inicio y verificar que ya no hay notificaciones pendientes con los nuevos umbrales
    await page.goto("/");
    await expect(page.getByTestId("notificaciones-vacias")).toBeVisible();
  });
});
