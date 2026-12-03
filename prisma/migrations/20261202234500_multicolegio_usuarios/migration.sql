-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "login" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_login_key" ON "Usuario"("login");

-- AlterTable: agregar usuarioId nullable temporalmente
ALTER TABLE "Institucion" ADD COLUMN "usuarioId" TEXT;
ALTER TABLE "CicloLectivo" ADD COLUMN "usuarioId" TEXT;
ALTER TABLE "Docente" ADD COLUMN "usuarioId" TEXT;

-- Crear usuario admin por defecto para heredar datos preexistentes
INSERT INTO "Usuario" ("id", "nombre", "login", "passwordHash", "createdAt", "updatedAt")
VALUES ('usuario_admin_default', 'Administrador', 'admin', '__MIGRATED_ADMIN_ENV__', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("login") DO NOTHING;

-- Asignar filas preexistentes al usuario admin
UPDATE "Institucion" SET "usuarioId" = (SELECT "id" FROM "Usuario" WHERE "login" = 'admin' LIMIT 1) WHERE "usuarioId" IS NULL;
UPDATE "CicloLectivo" SET "usuarioId" = (SELECT "id" FROM "Usuario" WHERE "login" = 'admin' LIMIT 1) WHERE "usuarioId" IS NULL;
UPDATE "Docente" SET "usuarioId" = (SELECT "id" FROM "Usuario" WHERE "login" = 'admin' LIMIT 1) WHERE "usuarioId" IS NULL;

-- Hacer usuarioId obligatorio
ALTER TABLE "Institucion" ALTER COLUMN "usuarioId" SET NOT NULL;
ALTER TABLE "CicloLectivo" ALTER COLUMN "usuarioId" SET NOT NULL;
ALTER TABLE "Docente" ALTER COLUMN "usuarioId" SET NOT NULL;

-- Reemplazar índices únicos globales por compuestos por usuario
DROP INDEX IF EXISTS "Institucion_nombre_key";
DROP INDEX IF EXISTS "CicloLectivo_anio_key";
DROP INDEX IF EXISTS "Docente_email_key";

CREATE INDEX "Institucion_usuarioId_idx" ON "Institucion"("usuarioId");
CREATE UNIQUE INDEX "Institucion_usuarioId_nombre_key" ON "Institucion"("usuarioId", "nombre");

CREATE INDEX "CicloLectivo_usuarioId_idx" ON "CicloLectivo"("usuarioId");
CREATE UNIQUE INDEX "CicloLectivo_usuarioId_anio_key" ON "CicloLectivo"("usuarioId", "anio");

CREATE INDEX "Docente_usuarioId_idx" ON "Docente"("usuarioId");
CREATE UNIQUE INDEX "Docente_usuarioId_email_key" ON "Docente"("usuarioId", "email");

-- AddForeignKey
ALTER TABLE "Institucion" ADD CONSTRAINT "Institucion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CicloLectivo" ADD CONSTRAINT "CicloLectivo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Docente" ADD CONSTRAINT "Docente_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
