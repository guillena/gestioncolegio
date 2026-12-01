-- CreateTable
CREATE TABLE "Docente" (
    "id" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT,
    "legajo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Docente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Programa" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "anioEscolar" TEXT NOT NULL,
    "asignatura" TEXT NOT NULL,
    "descripcion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Programa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Unidad" (
    "id" TEXT NOT NULL,
    "programaId" TEXT NOT NULL,
    "numero" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Unidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Nap" (
    "id" TEXT NOT NULL,
    "unidadId" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Nap_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Curso" (
    "id" TEXT NOT NULL,
    "anioEscolar" TEXT NOT NULL,
    "asignatura" TEXT NOT NULL,
    "division" TEXT NOT NULL DEFAULT '',
    "anioLectivo" INTEGER NOT NULL,
    "docenteId" TEXT,
    "programaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Curso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alumno" (
    "id" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "documento" TEXT,
    "cursoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Alumno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NapCuatrimestre" (
    "id" TEXT NOT NULL,
    "napId" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "cuatrimestre" INTEGER NOT NULL,
    "porcentaje" INTEGER NOT NULL DEFAULT 100,
    "observacion" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NapCuatrimestre_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Actividad" (
    "id" TEXT NOT NULL,
    "napId" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "anioLectivo" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Actividad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evaluacion" (
    "id" TEXT NOT NULL,
    "alumnoId" TEXT NOT NULL,
    "actividadId" TEXT NOT NULL,
    "nota" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Docente_email_key" ON "Docente"("email");

-- CreateIndex
CREATE INDEX "Programa_anioEscolar_asignatura_idx" ON "Programa"("anioEscolar", "asignatura");

-- CreateIndex
CREATE INDEX "Unidad_programaId_numero_idx" ON "Unidad"("programaId", "numero");

-- CreateIndex
CREATE UNIQUE INDEX "Unidad_programaId_numero_key" ON "Unidad"("programaId", "numero");

-- CreateIndex
CREATE INDEX "Nap_unidadId_idx" ON "Nap"("unidadId");

-- CreateIndex
CREATE UNIQUE INDEX "Nap_unidadId_codigo_key" ON "Nap"("unidadId", "codigo");

-- CreateIndex
CREATE INDEX "Curso_anioLectivo_idx" ON "Curso"("anioLectivo");

-- CreateIndex
CREATE UNIQUE INDEX "Curso_anioEscolar_asignatura_division_anioLectivo_key" ON "Curso"("anioEscolar", "asignatura", "division", "anioLectivo");

-- CreateIndex
CREATE INDEX "Alumno_cursoId_apellido_nombre_idx" ON "Alumno"("cursoId", "apellido", "nombre");

-- CreateIndex
CREATE INDEX "NapCuatrimestre_cursoId_cuatrimestre_idx" ON "NapCuatrimestre"("cursoId", "cuatrimestre");

-- CreateIndex
CREATE UNIQUE INDEX "NapCuatrimestre_napId_cursoId_cuatrimestre_key" ON "NapCuatrimestre"("napId", "cursoId", "cuatrimestre");

-- CreateIndex
CREATE INDEX "Actividad_cursoId_anioLectivo_idx" ON "Actividad"("cursoId", "anioLectivo");

-- CreateIndex
CREATE INDEX "Actividad_napId_anioLectivo_idx" ON "Actividad"("napId", "anioLectivo");

-- CreateIndex
CREATE INDEX "Evaluacion_actividadId_idx" ON "Evaluacion"("actividadId");

-- CreateIndex
CREATE UNIQUE INDEX "Evaluacion_alumnoId_actividadId_key" ON "Evaluacion"("alumnoId", "actividadId");

-- AddForeignKey
ALTER TABLE "Unidad" ADD CONSTRAINT "Unidad_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "Programa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Nap" ADD CONSTRAINT "Nap_unidadId_fkey" FOREIGN KEY ("unidadId") REFERENCES "Unidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Curso" ADD CONSTRAINT "Curso_docenteId_fkey" FOREIGN KEY ("docenteId") REFERENCES "Docente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Curso" ADD CONSTRAINT "Curso_programaId_fkey" FOREIGN KEY ("programaId") REFERENCES "Programa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Alumno" ADD CONSTRAINT "Alumno_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NapCuatrimestre" ADD CONSTRAINT "NapCuatrimestre_napId_fkey" FOREIGN KEY ("napId") REFERENCES "Nap"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NapCuatrimestre" ADD CONSTRAINT "NapCuatrimestre_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Actividad" ADD CONSTRAINT "Actividad_napId_fkey" FOREIGN KEY ("napId") REFERENCES "Nap"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Actividad" ADD CONSTRAINT "Actividad_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "Curso"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluacion" ADD CONSTRAINT "Evaluacion_alumnoId_fkey" FOREIGN KEY ("alumnoId") REFERENCES "Alumno"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evaluacion" ADD CONSTRAINT "Evaluacion_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad"("id") ON DELETE CASCADE ON UPDATE CASCADE;
