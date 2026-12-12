import { expect, test } from "@playwright/test";

test.describe("Inicio simplificado, selector de curso y Configuración", () => {
  test("muestra 4 botones principales, estado vacío con 0 cursos, redirección directa con 1 curso y selector con Clases de hoy con >1 curso", async ({
    page,
  }) => {
    test.setTimeout(90000);
    const tag = `${Date.now().toString().slice(-6)}_${test.info().project.name}`;

    // Fijar reloj del navegador en un MARTES (díaSemana=2, que es el horario por defecto al crear curso)
    await page.clock.setFixedTime(new Date("2026-03-10T18:00:00Z"));

    const regRes = await page.request.post("/api/auth/register", {
      data: {
        nombre: "Docente",
        apellido: `Simple ${tag}`,
        login: `simple_${tag}`.toLowerCase(),
        password: "ClaveSegura123",
        nombreColegio: `Colegio Simple ${tag}`,
      },
    });
    expect(regRes.ok()).toBeTruthy();

    // 1. Verificar Inicio minimalista con 4 botones pedagógicos, rueda de Configuración con tooltip y card de Notificaciones
    await page.goto("/");
    await expect(page.getByTestId("inicio-btn-asistencias")).toBeVisible();
    await expect(page.getByTestId("inicio-btn-calificaciones")).toBeVisible();
    await expect(page.getByTestId("inicio-btn-trayectoria")).toBeVisible();
    await expect(page.getByTestId("inicio-btn-informe-final")).toBeVisible();

    const btnConfig = page.getByTestId("inicio-btn-configuracion");
    await expect(btnConfig).toBeVisible();
    await expect(btnConfig).toHaveText("");
    if (test.info().project.name !== "mobile") {
      await btnConfig.hover();
      await expect(page.getByRole("tooltip")).toHaveText("Configuración");
    }

    await expect(page.getByTestId("card-notificaciones")).toBeVisible();
    await expect(page.getByTestId("notificaciones-vacias")).toBeVisible();

    // 2. Con 0 cursos, tocar Asistencias muestra estado vacío invitando a crear el primer curso
    await page.getByTestId("inicio-btn-asistencias").click();
    await expect(page.getByTestId("empty-cursos-selector")).toBeVisible();
    await page.getByRole("link", { name: "Crear mi primer curso" }).click();
    await expect(page).toHaveURL(/\/cursos$/, { timeout: 15000 });

    // Crear 1.º curso (tiene horario por defecto los Martes 15:15–17:15)
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("2°");
    await page.getByLabel("División *").fill("A");
    await page.getByLabel("Materia *").fill("Geografía");
    await page.getByRole("button", { name: "Crear curso" }).click();
    await expect(
      page.locator("article", { hasText: "2° A — Geografía" }).first()
    ).toBeVisible();

    // 3. Con exactamente 1 curso, tocar Asistencias o Calificaciones redirige directo sin selector
    await page.goto("/");
    await page.getByTestId("inicio-btn-asistencias").click();
    await expect(page).toHaveURL(/\/cursos\/[^/]+\/asistencias$/, {
      timeout: 15000,
    });

    await page.goto("/");
    await page.getByTestId("inicio-btn-calificaciones").click();
    await expect(page).toHaveURL(/\/cursos\/[^/]+\/calificaciones$/, {
      timeout: 15000,
    });

    // 4. Verificar hub de Configuración (/configuracion) con accesos a Cursos, Colegios, Ciclos y Docentes
    await page.goto("/");
    await page.getByTestId("inicio-btn-configuracion").click();
    await expect(page).toHaveURL(/\/configuracion$/, { timeout: 15000 });
    await expect(page.getByTestId("config-card-cursos")).toBeVisible();
    await expect(page.getByTestId("config-card-colegios")).toBeVisible();
    await expect(page.getByTestId("config-card-ciclos")).toBeVisible();
    await expect(page.getByTestId("config-card-docentes")).toBeVisible();

    // Crear un 2.º curso desde Configuración -> Cursos
    await page.getByTestId("config-card-cursos").click();
    await expect(page).toHaveURL(/\/cursos$/, { timeout: 15000 });
    await page.getByRole("button", { name: "Nuevo curso" }).first().click();
    await page.getByLabel("Año escolar *").selectOption("3°");
    await page.getByLabel("División *").fill("B");
    await page.getByLabel("Materia *").fill("Historia");
    await page.getByRole("button", { name: "Crear curso" }).click();
    await expect(
      page.locator("article", { hasText: "3° B — Historia" }).first()
    ).toBeVisible();

    // 5. Con >1 curso, tocar Asistencias muestra el selector destacando "Clases de hoy" (es martes)
    await page.goto("/");
    await page.getByTestId("inicio-btn-asistencias").click();
    await expect(page).toHaveURL(/\/asistencias$/, { timeout: 15000 });
    const seccionHoy = page.getByTestId("seccion-clases-hoy");
    await expect(seccionHoy).toBeVisible();
    await expect(seccionHoy).toContainText("2° A — Geografía");
    await expect(seccionHoy).toContainText("3° B — Historia");

    await seccionHoy.getByRole("link", { name: /2° A — Geografía/ }).click();
    await expect(page).toHaveURL(/\/cursos\/[^/]+\/asistencias$/, {
      timeout: 15000,
    });
  });
});
