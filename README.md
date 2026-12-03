# Gestión Colegio — Ausencias y Calificaciones por Contenido

Aplicación web Full-Stack (**Next.js App Router + TypeScript + Prisma ORM + PostgreSQL 16 en Docker**) diseñada para el seguimiento docente diario por colegio, ciclo lectivo y curso.

## Estructura del modelo

1. **Colegio / Institución** → **Ciclo Lectivo** (define `fechaInicio` y `fechaFin` para `1.º Cuatrimestre` y `2.º Cuatrimestre`) → **Curso** (`Año escolar + División`, `Materia` y `Días/Horarios de cursada`).
2. **Ausencias** (`/cursos/[cursoId]/ausencias`):
   - Grilla auto-generada con las fechas reales de cursada dentro de C1 o C2.
   - Cambio en **1 clic** entre los 3 únicos tipos permitidos: **Ausente (`A`)**, **Justificada (`J`)**, **Tarde (`T`)** (sin marca = Presente).
   - Alta rápida de alumnos en el mismo lugar, compartidos automáticamente con Calificaciones.
3. **Calificaciones por Contenido** (`/cursos/[cursoId]/calificaciones`):
   - Grilla `Alumno × Contenidos` agrupada automáticamente en **C1** y **C2** según la fecha de cada contenido.
   - Botón **`+ Agregar contenido`** directo en la grilla con creación al vuelo de **Unidad en números romanos** (`I, II, III, IV, V...`), **Tipo de actividad único** y **NAP con descripción**.
   - **Notas válidas**: `1.00` a `10.00` con decimales únicamente **`.00`, `.25`, `.50` o `.75`**.
   - **Regla de redondeo por cuatrimestre**:
     - Decimal `<= .49` → redondea hacia abajo.
     - Decimal `>= .51` → redondea hacia arriba.
     - Decimal `= .50` → hacia arriba si todos los contenidos del cuatrimestre tienen nota; hacia abajo si falta nota en alguno.
     - Nota final `>= 7` → **Aprobado**; `< 7` → **No aprobado**.

## Puesta en marcha local

```bash
npm install
cp .env.example .env
docker compose up -d
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

## Cuentas multiusuario (multicolegio)

- Cada cuenta registrada (`/registro`) dispone de su propio espacio aislado con todos los módulos de la plataforma.
- Al registrarse se crean automáticamente el colegio inicial indicado y el ciclo lectivo del año en curso (editables luego).
- Desde **Mi cuenta** (`/cuenta`) cada usuario puede actualizar su nombre, login y contraseña.

## Variables de entorno (local y Railway)

Configurar en `.env` (local) y en **Variables** del servicio en Railway:

- `DATABASE_URL`: cadena de conexión a PostgreSQL
- `ADMIN_USERNAME`: usuario administrador inicial para seed/migración (ej. `admin`)
- `ADMIN_PASSWORD`: contraseña inicial del administrador
- `AUTH_SECRET`: secreto aleatorio (mín. 32 caracteres) para firmar la cookie `HttpOnly` HMAC-SHA256

## Pruebas y verificación

```bash
npx vitest run
npx playwright test
npm run build
```
