-- CreateEnum
CREATE TYPE "MotivoSinClase" AS ENUM ('AUSENCIA_DOCENTE', 'FERIADO', 'PARO', 'JORNADA', 'OTRO');

-- CreateTable
CREATE TABLE "DiaSinClase" (
    "id" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "motivo" "MotivoSinClase" NOT NULL,
    "observacion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiaSinClase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DiaSinClase_cursoId_fecha_idx" ON "DiaSinClase"("cursoId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "DiaSinClase_cursoId_fecha_key" ON "DiaSinClase"("cursoId", "fecha");

-- AddForeignKey
ALTER TABLE "DiaSinClase" ADD CONSTRAINT "DiaSinClase_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;
