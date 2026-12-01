-- DropForeignKey
ALTER TABLE "Curso" DROP CONSTRAINT "Curso_programaId_fkey";

-- DropIndex
DROP INDEX "Curso_anioEscolar_asignatura_division_anioLectivo_key";

-- AlterTable
ALTER TABLE "Curso" DROP COLUMN "anioEscolar",
DROP COLUMN "asignatura",
ALTER COLUMN "programaId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Curso_programaId_division_anioLectivo_key" ON "Curso"("programaId", "division", "anioLectivo");

-- AddForeignKey
ALTER TABLE "Curso" ADD CONSTRAINT "Curso_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "Programa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
