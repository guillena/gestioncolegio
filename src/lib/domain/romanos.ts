const ROMAN_MAP: [number, string][] = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

export function aNumeroRomano(numero: number): string {
  if (!Number.isInteger(numero) || numero < 1 || numero > 3999) {
    throw new RangeError("El número de unidad debe ser un entero entre 1 y 3999.");
  }
  let restante = numero;
  let resultado = "";
  for (const [valor, simbolo] of ROMAN_MAP) {
    while (restante >= valor) {
      resultado += simbolo;
      restante -= valor;
    }
  }
  return resultado;
}
