-- AlterTable
ALTER TABLE "Usuario"
ADD COLUMN "alertaAusenciasActiva" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "alertaAusenciasMinimo" INTEGER NOT NULL DEFAULT 4,
ADD COLUMN "alertaCalificacionesActiva" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "alertaCalificacionesMinimo" INTEGER NOT NULL DEFAULT 3;
