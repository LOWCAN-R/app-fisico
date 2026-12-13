import { describe, expect, it } from "vitest";
import { cumplimiento, lineaObjetivo, records } from "./resumen";

describe("resumen semanal", () => {
  const obj = { kcal: 3000, proteina: 135 };
  const m = (kcal: number, proteina: number) => ({ kcal, proteina, grasa: 0, carbohidratos: 0 });
  it("cuenta días que cumplen kcal (±10 %) y proteína (≥95 %)", () => {
    expect(
      cumplimiento([
        { fecha: "a", total: m(2950, 140), objetivo: obj },
        { fecha: "b", total: m(2500, 120), objetivo: obj },
        { fecha: "c", total: m(0, 0), objetivo: obj },
      ]),
    ).toEqual({ registrados: 2, kcal: 1, proteina: 1 });
  });
  it("detecta récords de e1RM frente a semanas anteriores", () => {
    const s = (ejercicioId: string, peso: number) => ({ ejercicioId, peso, reps: 8 });
    expect(records([s("banca", 62.5), s("remo", 50)], [s("banca", 60), s("remo", 55)]).map((r) => r.ejercicioId)).toEqual(["banca"]);
  });
  it("la línea de objetivo sube el % semanal", () => {
    const l = lineaObjetivo({ fecha: "2026-12-01", kg: 64 }, ["2026-12-01", "2026-12-08"], 0.4);
    expect(l[1].y).toBeCloseTo(64.256, 3);
  });
});
