import { describe, expect, it } from "vitest";
import { EJERCICIOS, ejercicioPorId } from "./ejercicios";
import { RUTINA } from "./rutina";
import { volumenPorMusculo } from "@/dominio/progresion";

describe("biblioteca de ejercicios", () => {
  it("ids únicos", () => expect(new Set(EJERCICIOS.map((e) => e.id)).size).toBe(EJERCICIOS.length));
  it("cada alternativa existe y cada ejercicio tiene al menos una", () => {
    for (const e of EJERCICIOS) {
      expect(e.alternativas.length, e.id).toBeGreaterThan(0);
      for (const a of e.alternativas) expect(ejercicioPorId(a), `${e.id} → ${a}`).toBeDefined();
    }
  });
  it("cada ejercicio avisa de algún error común", () => {
    for (const e of EJERCICIOS) expect(e.errores.length, e.id).toBeGreaterThan(0);
  });
});

describe("rutina por defecto", () => {
  it("todos los ejercicios existen", () => {
    for (const d of RUTINA) for (const p of d.ejercicios) expect(ejercicioPorId(p.ejercicioId), p.ejercicioId).toBeDefined();
  });

  it("sin el sábado, cada músculo grande queda entre 10 y 20 series semanales", () => {
    const musculos = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]));
    const series = RUTINA.filter((d) => !d.opcional).flatMap((d) =>
      d.ejercicios.flatMap((p) => Array.from({ length: p.series }, () => ({ ejercicioId: p.ejercicioId, peso: 1, reps: p.repsMax, rir: 2 }))),
    );
    const v = volumenPorMusculo(series, musculos);
    for (const m of ["pecho", "espalda", "hombro", "cuadriceps", "isquios"]) {
      expect(v[m], m).toBeGreaterThanOrEqual(10);
      expect(v[m], m).toBeLessThanOrEqual(20);
    }
  });

  it("cada músculo grande se entrena al menos 2 días", () => {
    for (const m of ["pecho", "espalda", "cuadriceps", "isquios"]) {
      const dias = RUTINA.filter(
        (d) => !d.opcional && d.ejercicios.some((p) => ejercicioPorId(p.ejercicioId)!.principal === m),
      ).length;
      expect(dias, m).toBeGreaterThanOrEqual(2);
    }
  });
});
