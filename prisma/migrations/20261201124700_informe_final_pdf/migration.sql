-- AlterTable
ALTER TABLE "Curso" ADD COLUMN "clasesEfectivas" INTEGER,
ADD COLUMN "preceptor" TEXT;

-- CreateTable
CREATE TABLE "InformeFinalAlumno" (
    "id" TEXT NOT NULL,
    "alumnoId" TEXT NOT NULL,
    "intenC1" DOUBLE PRECISION,
    "califFinalManual" DOUBLE PRECISION,
    "diciembre" DOUBLE PRECISION,
    "febrero" DOUBLE PRECISION,
    "trayectoria" TEXT,
    "califDefManual" DOUBLE PRECISION,
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InformeFinalAlumno_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InformeFinalAlumno_alumnoId_key" ON "InformeFinalAlumno"("alumnoId");

-- AddForeignKey
ALTER TABLE "InformeFinalAlumno" ADD CONSTRAINT "InformeFinalAlumno_alumnoId_fkey" FOREIGN KEY ("alumnoId") REFERENCES "Alumno"("id") ON DELETE CASCADE ON UPDATE CASCADE;
