-- AlterTable
ALTER TABLE "Alumno" ADD COLUMN "archivadoAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Alumno_cursoId_archivadoAt_apellido_nombre_idx" ON "Alumno"("cursoId", "archivadoAt", "apellido", "nombre");
