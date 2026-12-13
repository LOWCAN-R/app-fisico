/**
 * Ajuste semanal de calorías a partir del peso real.
 * Se compara la media de cada semana (lunes a domingo) con la anterior:
 *  - menos de 0,2 kg/semana durante 2 semanas seguidas → sugerir +150-200 kcal
 *  - más de 0,5 kg/semana → sugerir −150-200 kcal
 * Siempre es una sugerencia que el usuario acepta o descarta.
 */
import { diasEntre, inicioSemana, sumarDias } from "./fechas";

export type RegistroPeso = { fecha: string; kg: number };

/** Media de los últimos 7 días (incluido el día dado). Necesita al menos 3 registros. */
export function mediaMovil7(pesos: RegistroPeso[], fecha: string): number | null {
  const desde = sumarDias(fecha, -6);
  const v = pesos.filter((p) => p.fecha >= desde && p.fecha <= fecha).map((p) => p.kg);
  if (v.length < 3) return null;
  return v.reduce((a, b) => a + b, 0) / v.length;
}

/** Serie de medias móviles para cada día con registro. */
export function serieMediaMovil(pesos: RegistroPeso[]) {
  return [...pesos]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((p) => ({ x: p.fecha, y: mediaMovil7(pesos, p.fecha) }))
    .filter((p): p is { x: string; y: number } => p.y !== null);
}

/** Media de cada semana completa o en curso (mínimo 3 pesajes), ordenadas de más antigua a más reciente. */
export function mediasSemanales(pesos: RegistroPeso[]): { semana: string; media: number; n: number }[] {
  const g = new Map<string, number[]>();
  for (const p of pesos) {
    const s = inicioSemana(p.fecha);
    g.set(s, [...(g.get(s) ?? []), p.kg]);
  }
  return [...g.entries()]
    .filter(([, v]) => v.length >= 3)
    .map(([semana, v]) => ({ semana, media: v.reduce((a, b) => a + b, 0) / v.length, n: v.length }))
    .sort((a, b) => a.semana.localeCompare(b.semana));
}

export type Ajuste = { deltaKcal: number; motivo: string; semana: string } | null;

const kg = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(2).replace(".", ",")} kg`;

/**
 * Sugerencia para la semana que acaba de terminar.
 * Solo compara semanas consecutivas.
 */
export function sugerirAjuste(pesos: RegistroPeso[], { minimo = 0.2, maximo = 0.5 } = {}): Ajuste {
  const m = mediasSemanales(pesos);
  if (m.length < 2) return null;
  const ult = m[m.length - 1];
  const pen = m[m.length - 2];
  if (diasEntre(pen.semana, ult.semana) !== 7) return null;
  const d1 = ult.media - pen.media;

  if (d1 > maximo) {
    return {
      semana: ult.semana,
      deltaKcal: d1 > maximo + 0.2 ? -200 : -150,
      motivo: `Has subido ${kg(d1)} esta semana, más de ${String(maximo).replace(".", ",")} kg: parte puede ser grasa.`,
    };
  }

  if (m.length >= 3) {
    const ant = m[m.length - 3];
    if (diasEntre(ant.semana, pen.semana) === 7) {
      const d0 = pen.media - ant.media;
      if (d0 < minimo && d1 < minimo) {
        return {
          semana: ult.semana,
          deltaKcal: d0 + d1 < 0 ? 200 : 150,
          motivo: `Dos semanas por debajo de ${String(minimo).replace(".", ",")} kg (${kg(d0)} y ${kg(d1)}).`,
        };
      }
    }
  }
  return null;
}
