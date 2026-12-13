/**
 * Energía: gasto en reposo (Mifflin-St Jeor) × factor de actividad + superávit.
 * El factor de actividad es una estimación; el ajuste semanal con tu peso real la corrige.
 */
import { desdeClave } from "./fechas";

export type Sexo = "hombre" | "mujer";

export function edad(fechaNacimiento: string, hoy: string): number {
  const n = desdeClave(fechaNacimiento);
  const h = desdeClave(hoy);
  let e = h.getUTCFullYear() - n.getUTCFullYear();
  if (h.getUTCMonth() < n.getUTCMonth() || (h.getUTCMonth() === n.getUTCMonth() && h.getUTCDate() < n.getUTCDate())) e--;
  return e;
}

/** Mifflin-St Jeor (1990): kcal/día en reposo. */
export function mifflin({ sexo, pesoKg, alturaCm, edad }: { sexo: Sexo; pesoKg: number; alturaCm: number; edad: number }) {
  return 10 * pesoKg + 6.25 * alturaCm - 5 * edad + (sexo === "hombre" ? 5 : -161);
}

/** Superávit inicial por defecto: dentro de las ~360-480 kcal/día que propone Slater et al. (2019). */
export const SUPERAVIT_POR_DEFECTO = 400;

export function redondear(n: number, a: number) {
  return Math.round(n / a) * a;
}

export function kcalObjetivo(p: {
  sexo: Sexo;
  pesoKg: number;
  alturaCm: number;
  edad: number;
  factorActividad: number;
  superavit?: number;
}) {
  return redondear(mifflin(p) * p.factorActividad + (p.superavit ?? SUPERAVIT_POR_DEFECTO), 50);
}

/** Ritmo objetivo en kg/semana a partir del % del peso corporal. */
export function ritmoKgSemana(pesoKg: number, pct: number) {
  return (pesoKg * pct) / 100;
}
