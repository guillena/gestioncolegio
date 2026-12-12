## 1. Base de datos, validación y dominio de Informe Final

- [ ] 1.1 Agregar el campo `intenC1Continua Boolean @default(false)` en `model InformeFinalAlumno` de `prisma/schema.prisma`, crear la migración SQL aditiva y aplicarla con `npx prisma migrate deploy`.
- [ ] 1.2 Actualizar `src/lib/validations/schemas.ts` (`informeFinalAlumnoSchema`) para que `intenC1` acepte `"CI"` (insensible a mayúsculas/minúsculas), notas `1..10` en múltiplos de `0.25` o vacío.
- [ ] 1.3 Actualizar `src/lib/domain/informe-final.ts` (`calcularFilaInformeFinal` y `formatearCalifFinalInforme`) para soportar `intenC1: number | "CI" | null`, calcular `CALIF. FINAL` como `"CI"` cuando `intenC1 === "CI"` o como el promedio exacto en dos decimales, y ampliar `src/lib/domain/__tests__/informe-final.test.ts`.

## 2. Servicios, UI (Desktop y Mobile) y Exportaciones (PDF y Excel)

- [ ] 2.1 Actualizar `src/lib/services/final-report.ts` y `src/app/actions.ts` para leer y persistir `"CI"` (`intenC1Continua`) o nota numérica en `InformeFinalAlumno`, y actualizar `src/lib/services/__tests__/final-report.test.ts`.
- [ ] 2.2 Actualizar `src/app/cursos/[cursoId]/informe-final/InformeFinalClient.tsx` (desktop y mobile): input de `INTEN 1° CUATRIM` compatible con `"CI"` y notas en cuartos con los colores de Calificaciones (`< 4` rojo, `4 a < 7` verde, `7 a 10` azul), y visualización de `CALIF. FINAL` con `"CI"` o dos decimales exactos.
- [ ] 2.3 Actualizar `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts` y `src/lib/services/course-excel.ts` (hoja `"Informe Final"`) para renderizar `"CI"` y `CALIF. FINAL` con dos decimales exactos.

## 3. Verificación y pruebas E2E

- [ ] 3.1 Actualizar/agregar prueba E2E de Informe Final verificando carga de `"CI"` en `INTEN 1° CUATRIM` → `"CI"` en `CALIF. FINAL`, carga de nota numérica con colores por rango → promedio exacto en 2 decimales, y descarga PDF en desktop (`1440px`) y mobile (`390px`).
- [ ] 3.2 Ejecutar `npx tsc --noEmit`, `npm test` y Playwright E2E verificando que todo pase sin errores.
