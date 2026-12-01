TRUNCATE TABLE "Evaluacion", "Actividad", "NapCuatrimestre", "Alumno", "Curso", "Nap", "Unidad", "Programa" CASCADE;

-- CreateEnum
CREATE TYPE "TipoAusencia" AS ENUM ('AUSENTE', 'JUSTIFICADA', 'TARDE');

-- DropForeignKey
ALTER TABLE "Actividad" DROP CONSTRAINT "Actividad_cursoId_fkey";

-- DropForeignKey
ALTER TABLE "Actividad" DROP CONSTRAINT "Actividad_napId_fkey";

-- DropForeignKey
ALTER TABLE "Curso" DROP CONSTRAINT "Curso_programaId_fkey";

-- DropForeignKey
ALTER TABLE "Evaluacion" DROP CONSTRAINT "Evaluacion_actividadId_fkey";

-- DropForeignKey
ALTER TABLE "Evaluacion" DROP CONSTRAINT "Evaluacion_alumnoId_fkey";

-- DropForeignKey
ALTER TABLE "Nap" DROP CONSTRAINT "Nap_unidadId_fkey";

-- DropForeignKey
ALTER TABLE "NapCuatrimestre" DROP CONSTRAINT "NapCuatrimestre_cursoId_fkey";

-- DropForeignKey
ALTER TABLE "NapCuatrimestre" DROP CONSTRAINT "NapCuatrimestre_napId_fkey";

-- DropForeignKey
ALTER TABLE "Unidad" DROP CONSTRAINT "Unidad_programaId_fkey";

-- DropIndex
DROP INDEX "Curso_anioLectivo_idx";

-- DropIndex
DROP INDEX "Curso_programaId_division_anioLectivo_key";

-- DropIndex
DROP INDEX "Nap_unidadId_codigo_key";

-- DropIndex
DROP INDEX "Nap_unidadId_idx";

-- DropIndex
DROP INDEX "Unidad_programaId_numero_idx";

-- DropIndex
DROP INDEX "Unidad_programaId_numero_key";

-- AlterTable
ALTER TABLE "Curso" DROP COLUMN "anioLectivo",
DROP COLUMN "programaId",
ADD COLUMN     "anioEscolar" TEXT NOT NULL,
ADD COLUMN     "cicloLectivoId" TEXT NOT NULL,
ADD COLUMN     "institucionId" TEXT NOT NULL,
ADD COLUMN     "materia" TEXT NOT NULL,
ALTER COLUMN "division" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Nap" DROP COLUMN "unidadId",
ADD COLUMN     "cursoId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Unidad" DROP COLUMN "nombre",
DROP COLUMN "programaId",
ADD COLUMN     "cursoId" TEXT NOT NULL;

-- DropTable
DROP TABLE "Actividad";

-- DropTable
DROP TABLE "Evaluacion";

-- DropTable
DROP TABLE "NapCuatrimestre";

-- DropTable
DROP TABLE "Programa";

-- CreateTable
CREATE TABLE "Institucion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Institucion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CicloLectivo" (
    "id" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "c1Inicio" DATE NOT NULL,
    "c1Fin" DATE NOT NULL,
    "c2Inicio" DATE NOT NULL,
    "c2Fin" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CicloLectivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HorarioCursada" (
    "id" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "diaSemana" INTEGER NOT NULL,
    "horaInicio" TEXT NOT NULL,
    "horaFin" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HorarioCursada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ausencia" (
    "id" TEXT NOT NULL,
    "alumnoId" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "tipo" "TipoAusencia" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ausencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TipoActividad" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TipoActividad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contenido" (
    "id" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "unidadId" TEXT NOT NULL,
    "tipoActividadId" TEXT NOT NULL,
    "napId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contenido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Calificacion" (
    "id" TEXT NOT NULL,
    "alumnoId" TEXT NOT NULL,
    "contenidoId" TEXT NOT NULL,
    "nota" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Calificacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Institucion_nombre_key" ON "Institucion"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "CicloLectivo_anio_key" ON "CicloLectivo"("anio");

-- CreateIndex
CREATE INDEX "HorarioCursada_cursoId_diaSemana_idx" ON "HorarioCursada"("cursoId", "diaSemana");

-- CreateIndex
CREATE INDEX "Ausencia_cursoId_fecha_idx" ON "Ausencia"("cursoId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "Ausencia_alumnoId_fecha_key" ON "Ausencia"("alumnoId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "TipoActividad_nombre_key" ON "TipoActividad"("nombre");

-- CreateIndex
CREATE INDEX "Contenido_cursoId_fecha_idx" ON "Contenido"("cursoId", "fecha");

-- CreateIndex
CREATE INDEX "Calificacion_contenidoId_idx" ON "Calificacion"("contenidoId");

-- CreateIndex
CREATE UNIQUE INDEX "Calificacion_alumnoId_contenidoId_key" ON "Calificacion"("alumnoId", "contenidoId");

-- CreateIndex
CREATE INDEX "Curso_institucionId_idx" ON "Curso"("institucionId");

-- CreateIndex
CREATE INDEX "Curso_cicloLectivoId_idx" ON "Curso"("cicloLectivoId");

-- CreateIndex
CREATE UNIQUE INDEX "Curso_institucionId_cicloLectivoId_anioEscolar_division_mat_key" ON "Curso"("institucionId", "cicloLectivoId", "anioEscolar", "division", "materia");

-- CreateIndex
CREATE INDEX "Nap_cursoId_idx" ON "Nap"("cursoId");

-- CreateIndex
CREATE UNIQUE INDEX "Nap_cursoId_codigo_key" ON "Nap"("cursoId", "codigo");

-- CreateIndex
CREATE INDEX "Unidad_cursoId_numero_idx" ON "Unidad"("cursoId", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "Unidad_cursoId_numero_key" ON "Unidad"("cursoId", "numero");

-- AddForeignKey
ALTER TABLE "Curso" ADD CONSTRAINT "Curso_institucionId_fkey" FOREIGN KEY ("institucionId") REFERENCES "Institucion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Curso" ADD CONSTRAINT "Curso_cicloLectivoId_fkey" FOREIGN KEY ("cicloLectivoId") REFERENCES "CicloLectivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HorarioCursada" ADD CONSTRAINT "HorarioCursada_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ausencia" ADD CONSTRAINT "Ausencia_alumnoId_fkey" FOREIGN KEY ("alumnoId") REFERENCES "Alumno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ausencia" ADD CONSTRAINT "Ausencia_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Unidad" ADD CONSTRAINT "Unidad_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nap" ADD CONSTRAINT "Nap_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contenido" ADD CONSTRAINT "Contenido_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contenido" ADD CONSTRAINT "Contenido_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contenido" ADD CONSTRAINT "Contenido_tipoActividadId_fkey" FOREIGN KEY ("tipoActividadId") REFERENCES "TipoActividad"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contenido" ADD CONSTRAINT "Contenido_napId_fkey" FOREIGN KEY ("napId") REFERENCES "Nap"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Calificacion" ADD CONSTRAINT "Calificacion_alumnoId_fkey" FOREIGN KEY ("alumnoId") REFERENCES "Alumno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Calificacion" ADD CONSTRAINT "Calificacion_contenidoId_fkey" FOREIGN KEY ("contenidoId") REFERENCES "Contenido"("id") ON DELETE CASCADE ON UPDATE CASCADE;
