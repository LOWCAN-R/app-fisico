import { edad, kcalObjetivo } from "@/dominio/energia";
import { calcularMacros } from "@/dominio/macros";
import type { ObjetivoNutricion, Perfil } from "./tipos";

/** Datos iniciales de Álvaro (editables en Ajustes). */
export const PERFIL_INICIAL: Perfil = {
  id: "yo",
  sexo: "hombre",
  fechaNacimiento: "2007-01-01",
  alturaCm: 185,
  pesoInicialKg: 64,
  factorActividad: 1.55,
  pesoObjetivoMin: 80,
  pesoObjetivoMax: 90,
  ritmoSemanalPct: 0.4,
  horasComidas: ["11:00", "14:00", "17:00", "22:00"],
  horaEntreno: "18:00",
  creatina: true,
  proteinaGkg: 2.1,
  grasaPct: 26,
  superavit: 400,
};

export function objetivoDesdePerfil(
  p: Perfil,
  pesoKg: number,
  desde: string,
  origen: ObjetivoNutricion["origen"],
): ObjetivoNutricion {
  const kcal = kcalObjetivo({
    sexo: p.sexo,
    pesoKg,
    alturaCm: p.alturaCm,
    edad: edad(p.fechaNacimiento, desde),
    factorActividad: p.factorActividad,
    superavit: p.superavit,
  });
  return { desde, origen, ...calcularMacros({ kcal, pesoKg, proteinaGkg: p.proteinaGkg, grasaPct: p.grasaPct }) };
}
