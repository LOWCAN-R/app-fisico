import { porGramos, sumar, type Macros } from "@/dominio/macros";
import { claveDia } from "@/dominio/fechas";
import type { BaseDatos } from "./db";
import type { Alimento, ObjetivoNutricion, RegistroComida } from "./tipos";

/** Objetivo vigente en una fecha: el último con "desde" anterior o igual. */
export async function objetivoVigente(base: BaseDatos, fecha = claveDia()): Promise<ObjetivoNutricion | undefined> {
  const l = await base.objetivosNutricion.where("desde").belowOrEqual(fecha).sortBy("desde");
  return l[l.length - 1] ?? (await base.objetivosNutricion.orderBy("desde").first());
}

export async function registrar(base: BaseDatos, fecha: string, comida: number, a: Alimento, gramos: number) {
  const m = porGramos(a, gramos);
  await base.registrosComida.add({ fecha, comida, alimentoId: a.id, nombre: a.nombre, gramos, ...m });
}

export async function registrarPlantilla(base: BaseDatos, fecha: string, comida: number, plantillaId: string) {
  const p = await base.plantillasComida.get(plantillaId);
  if (!p) return;
  const alimentos = await base.alimentos.bulkGet(p.items.map((i) => i.alimentoId));
  await base.transaction("rw", base.registrosComida, async () => {
    for (const [k, i] of p.items.entries()) {
      const a = alimentos[k];
      if (a) await registrar(base, fecha, comida, a, i.gramos);
    }
  });
}

export async function registrosDelDia(base: BaseDatos, fecha = claveDia()): Promise<RegistroComida[]> {
  return base.registrosComida.where("fecha").equals(fecha).toArray();
}

export const totales = (r: RegistroComida[]): Macros => sumar(r);

/** Totales por día para un rango de fechas. */
export async function totalesPorDia(base: BaseDatos, desde: string, hasta: string) {
  const r = await base.registrosComida.where("fecha").between(desde, hasta, true, true).toArray();
  const g = new Map<string, RegistroComida[]>();
  for (const x of r) g.set(x.fecha, [...(g.get(x.fecha) ?? []), x]);
  return new Map([...g.entries()].map(([f, l]) => [f, sumar(l)]));
}
