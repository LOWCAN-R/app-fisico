/**
 * Notas discretas cuando la rutina se aleja claramente de la evidencia.
 * Nunca bloquean: solo explican.
 */
import type { Musculo } from "@/semillas/ejercicios";

export type PlanSimple = { principal: Musculo; secundarios: Musculo[]; series: number; dia: number; repsMax: number; rirObjetivo: number };

export type Aviso = { texto: string; fuente: string };

const GRANDES: Musculo[] = ["pecho", "espalda", "hombro", "cuadriceps", "isquios", "gluteo"];

export function avisosRutina(plan: PlanSimple[], nombre: (m: Musculo) => string): Aviso[] {
  const avisos: Aviso[] = [];
  const series: Partial<Record<Musculo, number>> = {};
  const dias: Partial<Record<Musculo, Set<number>>> = {};
  for (const p of plan) {
    series[p.principal] = (series[p.principal] ?? 0) + p.series;
    for (const s of p.secundarios) series[s] = (series[s] ?? 0) + p.series * 0.5;
    (dias[p.principal] ??= new Set()).add(p.dia);
  }
  for (const m of GRANDES) {
    const n = series[m] ?? 0;
    if (n > 0 && n < 8)
      avisos.push({ texto: `${nombre(m)}: ${n} series a la semana. Por debajo de 10 el crecimiento suele ser menor.`, fuente: "schoenfeld2017" });
    if (n > 24)
      avisos.push({ texto: `${nombre(m)}: ${n} series a la semana. Hay poca evidencia por encima de 20: sube solo si sigues progresando y te recuperas bien.`, fuente: "schoenfeld2017" });
    const d = dias[m]?.size ?? 0;
    if (n > 0 && d === 1)
      avisos.push({ texto: `${nombre(m)} solo se entrena 1 día. Con el mismo volumen, 2 días por semana da más hipertrofia.`, fuente: "schoenfeld2016" });
  }
  if (plan.some((p) => p.rirObjetivo > 4))
    avisos.push({ texto: "Hay ejercicios con RIR objetivo mayor de 4: esas series quedan lejos del fallo y estimulan poco.", fuente: "refalo2023" });
  if (plan.some((p) => p.repsMax > 30))
    avisos.push({ texto: "Hay rangos por encima de 30 repeticiones: funcionan, pero las series se hacen largas para el mismo estímulo.", fuente: "schoenfeld2017" });
  return avisos;
}
