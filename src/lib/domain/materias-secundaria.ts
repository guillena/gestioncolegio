export const ANIOS_ESCOLARES = [
  "1°",
  "2°",
  "3°",
  "4°",
  "5°",
  "6°",
  "7°",
] as const;

export function normalizarAnioEscolar(valor: string): string {
  const trimmed = valor.trim();
  if (!trimmed) return "1°";
  const match = trimmed.match(/^([1-7])\s*(?:ro|do|to|mo|er|º|°|\.)?$/i);
  if (match) {
    return `${match[1]}°`;
  }
  return trimmed;
}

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
