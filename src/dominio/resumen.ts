/** Resumen semanal: peso, cumplimiento de nutrición, sesiones y récords. */
import { mejorE1rm, type SerieHecha } from "./progresion";
import type { Macros } from "./macros";

export type DiaNutricion = { fecha: string; total: Macros; objetivo: Pick<Macros, "kcal" | "proteina"> };

/** Días que cumplen: kcal dentro de ±10 % del objetivo; proteína al 95 % o más. */
export function cumplimiento(dias: DiaNutricion[]) {
  const registrados = dias.filter((d) => d.total.kcal > 0);
  const kcal = registrados.filter((d) => Math.abs(d.total.kcal - d.objetivo.kcal) <= d.objetivo.kcal * 0.1).length;
  const proteina = registrados.filter((d) => d.total.proteina >= d.objetivo.proteina * 0.95).length;
  return { registrados: registrados.length, kcal, proteina };
}

/** Ejercicios cuyo mejor e1RM de la semana supera todo lo anterior. */
export function records(
  semana: (SerieHecha & { ejercicioId: string })[],
  anteriores: (SerieHecha & { ejercicioId: string })[],
): { ejercicioId: string; e1rm: number }[] {
  const ids = [...new Set(semana.map((s) => s.ejercicioId))];
  const out: { ejercicioId: string; e1rm: number }[] = [];
  for (const id of ids) {
    const ahora = mejorE1rm(semana.filter((s) => s.ejercicioId === id));
    const antes = mejorE1rm(anteriores.filter((s) => s.ejercicioId === id));
    if (ahora !== null && antes !== null && ahora > antes + 0.01) out.push({ ejercicioId: id, e1rm: ahora });
  }
  return out;
}

/** Línea de objetivo: desde el primer peso, subiendo un % semanal. */
export function lineaObjetivo(inicio: { fecha: string; kg: number }, fechas: string[], pctSemanal: number) {
  const t0 = Date.parse(inicio.fecha);
  return fechas.map((x) => ({ x, y: inicio.kg * (1 + ((pctSemanal / 100) * (Date.parse(x) - t0)) / (7 * 86_400_000)) }));
}
