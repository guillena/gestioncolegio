export const MATERIAS_SECUNDARIA_ARGENTINA = [
  "Biología",
  "Ciencias Naturales",
  "Ciencias Sociales",
  "Construcción de la Ciudadanía",
  "Economía",
  "Educación Artística",
  "Educación Cívica",
  "Educación Física",
  "Filosofía",
  "Física",
  "Fisicoquímica",
  "Geografía",
  "Historia",
  "Inglés",
  "Lengua y Literatura",
  "Matemática",
  "NTICx / Informática",
  "Política y Ciudadanía",
  "Prácticas del Lenguaje",
  "Psicología",
  "Química",
  "Salud y Adolescencia",
  "Sociología",
  "Trabajo y Ciudadanía",
] as const;

export function normalizarTextoMateria(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function filtrarMateriasSecundaria(query: string): string[] {
  const q = normalizarTextoMateria(query);
  if (!q) {
    return [...MATERIAS_SECUNDARIA_ARGENTINA];
  }
  return MATERIAS_SECUNDARIA_ARGENTINA.filter((materia) =>
    normalizarTextoMateria(materia).includes(q)
  );
}
