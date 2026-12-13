/** Tipos compartidos entre el chat (navegador) y la función del servidor. */
export type Ambito = "nutricion" | "entreno";

export type MensajeChat = { rol: "yo" | "asesor"; texto: string; acciones?: Accion[] };

export type ItemComida = { alimentoId: string; gramos: number };

export type Accion =
  | { tipo: "objetivo"; kcal: number; proteina: number; grasa: number; carbohidratos: number; motivo: string }
  | { tipo: "comida"; comida: number; titulo: string; items: ItemComida[] }
  | { tipo: "carga"; ejercicioId: string; peso: number; repsMin: number; repsMax: number; nota: string };

/** Lo que el navegador manda: conversación + foto de tus datos. */
export type PeticionAsesor = {
  ambito: Ambito;
  mensajes: { rol: "yo" | "asesor"; texto: string }[];
  contexto: string;
};

/** Líneas NDJSON que devuelve la función. */
export type Trozo = { t: "texto"; v: string } | { t: "accion"; v: Accion } | { t: "error"; v: string } | { t: "fin" };

/** Comprueba que una acción propuesta por el modelo tiene sentido antes de enseñarla. */
export function validarAccion(nombre: string, x: unknown): Accion | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const num = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
  if (nombre === "proponer_objetivo") {
    if (num(o.kcal, 1200, 6000) && num(o.proteina, 40, 400) && num(o.grasa, 20, 300) && num(o.carbohidratos, 0, 900) && typeof o.motivo === "string")
      return { tipo: "objetivo", kcal: Math.round(o.kcal as number), proteina: Math.round(o.proteina as number), grasa: Math.round(o.grasa as number), carbohidratos: Math.round(o.carbohidratos as number), motivo: o.motivo };
    return null;
  }
  if (nombre === "proponer_comida") {
    const items = Array.isArray(o.items) ? o.items : [];
    const ok = items.length > 0 && items.length <= 12 && items.every((i) => i && typeof i.alimentoId === "string" && num(i.gramos, 1, 2000));
    if (ok && num(o.comida, 0, 5) && typeof o.titulo === "string")
      return { tipo: "comida", comida: Math.round(o.comida as number), titulo: o.titulo, items: items.map((i) => ({ alimentoId: i.alimentoId, gramos: Math.round(i.gramos) })) };
    return null;
  }
  if (nombre === "proponer_carga") {
    if (typeof o.ejercicioId === "string" && num(o.peso, 0, 500) && num(o.repsMin, 1, 50) && num(o.repsMax, 1, 50) && typeof o.nota === "string")
      return { tipo: "carga", ejercicioId: o.ejercicioId, peso: o.peso as number, repsMin: o.repsMin as number, repsMax: o.repsMax as number, nota: o.nota };
    return null;
  }
  return null;
}
