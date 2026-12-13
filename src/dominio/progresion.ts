/**
 * Cálculos de entrenamiento: e1RM, progresión doble y volumen por músculo.
 * Progresión doble: dentro de un rango de repeticiones, cuando todas las series
 * llegan al tope con el RIR objetivo, se sugiere subir el peso un 2,5-5 %.
 */

export type TipoEjercicio = "compuesto" | "aislamiento";

export type SerieHecha = {
  peso: number;
  reps: number;
  rir?: number | null;
  calentamiento?: boolean;
};

/** e1RM estimado con la fórmula de Epley. Solo fiable hasta 10 repeticiones. */
export function e1rm(peso: number, reps: number): number | null {
  if (peso <= 0 || reps <= 0 || reps > 10) return null;
  if (reps === 1) return peso;
  return peso * (1 + reps / 30);
}

/** Mejor e1RM de un conjunto de series (ignora calentamientos). */
export function mejorE1rm(series: SerieHecha[]): number | null {
  let mejor: number | null = null;
  for (const s of series) {
    if (s.calentamiento) continue;
    const v = e1rm(s.peso, s.reps);
    if (v !== null && (mejor === null || v > mejor)) mejor = v;
  }
  return mejor;
}

export type Prescripcion = {
  repsMin: number;
  repsMax: number;
  rirObjetivo: number;
  tipo: TipoEjercicio;
  /** Salto mínimo de carga disponible (kg). Barra: 2,5; mancuernas: 2; máquina: 2,5. */
  salto?: number;
};

export type Sugerencia =
  | { accion: "subir"; pesoSugerido: number; motivo: string }
  | { accion: "mantener"; pesoSugerido: number; motivo: string }
  | { accion: "sin-datos"; motivo: string };

/** Redondea hacia arriba al múltiplo del salto, siempre por encima del peso actual. */
export function redondearCarga(objetivo: number, actual: number, salto: number): number {
  const r = Math.ceil(objetivo / salto - 1e-9) * salto;
  const v = r > actual ? r : actual + salto;
  return Math.round(v * 100) / 100;
}

/**
 * Sugerencia para la próxima sesión a partir de las series de trabajo de la última.
 * Se considera "tope del rango con el RIR objetivo" si todas las series llegan a repsMax
 * y ninguna se quedó más de 1 repetición por debajo del RIR objetivo (es decir, no hubo
 * que ir al fallo para conseguirlo).
 */
export function sugerirProgresion(series: SerieHecha[], p: Prescripcion): Sugerencia {
  const trabajo = series.filter((s) => !s.calentamiento && s.reps > 0);
  if (trabajo.length === 0) return { accion: "sin-datos", motivo: "Aún no hay series registradas." };

  const peso = Math.max(...trabajo.map((s) => s.peso));
  const conPeso = trabajo.filter((s) => s.peso === peso);
  const todasAlTope = conPeso.every((s) => s.reps >= p.repsMax);
  const rirOk = conPeso.every((s) => s.rir == null || s.rir >= p.rirObjetivo - 1);

  if (todasAlTope && rirOk) {
    const pct = p.tipo === "compuesto" ? 0.025 : 0.05;
    const salto = p.salto ?? 2.5;
    const nuevo = redondearCarga(peso * (1 + pct), peso, salto);
    return {
      accion: "subir",
      pesoSugerido: nuevo,
      motivo: `Todas las series a ${p.repsMax} reps: sube a ${nuevo} kg y vuelve a ${p.repsMin} reps.`,
    };
  }
  return {
    accion: "mantener",
    pesoSugerido: peso,
    motivo: `Mantén ${peso} kg e intenta sumar repeticiones hasta llegar a ${p.repsMax} en todas las series.`,
  };
}

/** Descanso por defecto: 2-3 min en compuestos, 1-2 min en aislamiento. */
export function descansoPorDefecto(tipo: TipoEjercicio): number {
  return tipo === "compuesto" ? 150 : 90;
}

export type MusculosEjercicio = { principal: string; secundarios?: string[] };

/** Una serie es efectiva si no es calentamiento y queda a 0-3 RIR (o no se anotó RIR). */
export function esEfectiva(s: SerieHecha): boolean {
  return !s.calentamiento && s.reps > 0 && (s.rir == null || s.rir <= 3);
}

/**
 * Series efectivas por músculo: 1 para el músculo principal y 0,5 para cada secundario.
 */
export function volumenPorMusculo(
  series: (SerieHecha & { ejercicioId: string })[],
  musculos: Record<string, MusculosEjercicio>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of series) {
    if (!esEfectiva(s)) continue;
    const m = musculos[s.ejercicioId];
    if (!m) continue;
    out[m.principal] = (out[m.principal] ?? 0) + 1;
    for (const sec of m.secundarios ?? []) out[sec] = (out[sec] ?? 0) + 0.5;
  }
  return out;
}

/** Rango de 10-20 series por músculo y semana. */
export function estadoVolumen(series: number): "bajo" | "en-rango" | "alto" {
  if (series < 10) return "bajo";
  if (series > 20) return "alto";
  return "en-rango";
}
