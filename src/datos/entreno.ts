import { claveDia, diaSemana, inicioSemana, sumarDias } from "@/dominio/fechas";
import type { BaseDatos } from "./db";
import type { DiaRutina, Serie, Sesion } from "./tipos";

/** Día de rutina que toca hoy (o null si es descanso). */
export async function rutinaDeHoy(base: BaseDatos, hoy = claveDia()): Promise<DiaRutina | null> {
  const d = diaSemana(hoy);
  return (await base.diasRutina.where("dia").equals(d).first()) ?? null;
}

/** Sesiones de la semana (lunes a domingo) del día dado. */
export async function sesionesDeLaSemana(base: BaseDatos, hoy = claveDia()): Promise<Sesion[]> {
  const lunes = inicioSemana(hoy);
  return base.sesiones.where("fecha").between(lunes, sumarDias(lunes, 6), true, true).toArray();
}

export async function sesionAbierta(base: BaseDatos): Promise<Sesion | undefined> {
  const hoy = claveDia();
  return (await base.sesiones.where("fecha").equals(hoy).toArray()).find((s) => !s.fin);
}

export async function empezarSesion(base: BaseDatos, dia: DiaRutina): Promise<number> {
  const abierta = await sesionAbierta(base);
  if (abierta?.id) return abierta.id;
  return (await base.sesiones.add({
    fecha: claveDia(),
    diaRutinaId: dia.id,
    nombre: dia.nombre,
    inicio: Date.now(),
  })) as number;
}

export async function terminarSesion(base: BaseDatos, id: number) {
  await base.sesiones.update(id, { fin: Date.now() });
}

/** Series de la última sesión anterior en la que se hizo ese ejercicio. */
export async function ultimaMarca(base: BaseDatos, ejercicioId: string, antesDeSesion?: number): Promise<Serie[]> {
  const todas = await base.series.where("ejercicioId").equals(ejercicioId).toArray();
  const previas = todas.filter((s) => s.sesionId !== antesDeSesion);
  if (previas.length === 0) return [];
  const ultima = previas.reduce((a, b) => ((b.sesionId ?? 0) > (a.sesionId ?? 0) ? b : a)).sesionId;
  return previas.filter((s) => s.sesionId === ultima).sort((a, b) => a.orden - b.orden);
}
