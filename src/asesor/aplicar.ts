import { claveDia } from "@/dominio/fechas";
import type { BaseDatos } from "@/datos/db";
import { registrar } from "@/datos/nutricion";
import { validarAccion, type Accion } from "./tipos";

export const PREFIJO = "CUADERNO-ACCION";
const CLAVE_CARGAS = "cuaderno-cargas-asesor";

/** Saca las propuestas de un texto pegado desde el chat del asesor. */
export function leerAcciones(texto: string): Accion[] {
  const out: Accion[] = [];
  for (const linea of texto.split(/\r?\n/)) {
    const i = linea.indexOf(PREFIJO);
    if (i < 0) continue;
    try {
      const o = JSON.parse(linea.slice(i + PREFIJO.length).trim());
      const nombre = { objetivo: "proponer_objetivo", comida: "proponer_comida", carga: "proponer_carga" }[o?.tipo as string];
      const a = nombre ? validarAccion(nombre, o) : null;
      if (a) out.push(a);
    } catch {
      /* línea dañada: se ignora */
    }
  }
  return out;
}

export type CargaGuardada = { peso: number; repsMin: number; repsMax: number; nota: string; fecha: string };

export function leerCargas(): Record<string, CargaGuardada> {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARGAS) ?? "{}");
  } catch {
    return {};
  }
}

/** Aplica una propuesta. Devuelve un texto corto para enseñar al terminar. */
export async function aplicarAccion(b: BaseDatos, a: Accion, hoy = claveDia()): Promise<string> {
  if (a.tipo === "objetivo") {
    await b.objetivosNutricion.add({ desde: hoy, kcal: a.kcal, proteina: a.proteina, grasa: a.grasa, carbohidratos: a.carbohidratos, origen: "manual" });
    return `Objetivo nuevo: ${a.kcal} kcal y ${a.proteina} g de proteína desde hoy.`;
  }
  if (a.tipo === "comida") {
    let n = 0;
    for (const it of a.items) {
      const al = await b.alimentos.get(it.alimentoId);
      if (al) {
        await registrar(b, hoy, a.comida, al, it.gramos);
        n++;
      }
    }
    return `${a.titulo}: ${n} alimento${n === 1 ? "" : "s"} añadido${n === 1 ? "" : "s"} a la comida ${a.comida + 1}.`;
  }
  const cargas = leerCargas();
  cargas[a.ejercicioId] = { peso: a.peso, repsMin: a.repsMin, repsMax: a.repsMax, nota: a.nota, fecha: hoy };
  try {
    localStorage.setItem(CLAVE_CARGAS, JSON.stringify(cargas));
  } catch {
    /* sin almacenamiento */
  }
  const e = await b.ejercicios.get(a.ejercicioId);
  return `${e?.nombre ?? a.ejercicioId}: ${String(a.peso).replace(".", ",")} kg × ${a.repsMin}-${a.repsMax} la próxima vez.`;
}
