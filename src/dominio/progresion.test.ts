import { describe, expect, it } from "vitest";
import {
  e1rm,
  estadoVolumen,
  mejorE1rm,
  redondearCarga,
  sugerirProgresion,
  volumenPorMusculo,
} from "./progresion";

describe("e1rm (Epley)", () => {
  it("calcula 100 kg × 10 ≈ 133,3", () => expect(e1rm(100, 10)).toBeCloseTo(133.33, 1));
  it("1 repetición = el propio peso", () => expect(e1rm(80, 1)).toBe(80));
  it("no estima por encima de 10 reps", () => expect(e1rm(60, 12)).toBeNull());
  it("ignora calentamientos al buscar el mejor", () =>
    expect(mejorE1rm([{ peso: 100, reps: 5, calentamiento: true }, { peso: 60, reps: 8 }])).toBeCloseTo(76, 0));
});

describe("progresión doble", () => {
  const banca = { repsMin: 6, repsMax: 10, rirObjetivo: 2, tipo: "compuesto" as const };

  it("sube cuando todas las series llegan al tope con el RIR objetivo", () => {
    const s = sugerirProgresion(
      [
        { peso: 60, reps: 10, rir: 2 },
        { peso: 60, reps: 10, rir: 2 },
        { peso: 60, reps: 10, rir: 1 },
      ],
      banca,
    );
    expect(s.accion).toBe("subir");
    if (s.accion === "subir") expect(s.pesoSugerido).toBe(62.5);
  });

  it("mantiene si alguna serie no llega al tope", () => {
    const s = sugerirProgresion(
      [
        { peso: 60, reps: 10, rir: 2 },
        { peso: 60, reps: 9, rir: 1 },
      ],
      banca,
    );
    expect(s.accion).toBe("mantener");
  });

  it("mantiene si para llegar al tope hubo que ir al fallo", () => {
    const s = sugerirProgresion([{ peso: 60, reps: 10, rir: 0 }], banca);
    expect(s.accion).toBe("mantener");
  });

  it("en aislamiento sube un 5 % redondeado al salto disponible", () => {
    const s = sugerirProgresion([{ peso: 10, reps: 15, rir: 2 }], {
      repsMin: 10,
      repsMax: 15,
      rirObjetivo: 2,
      tipo: "aislamiento",
      salto: 2,
    });
    if (s.accion !== "subir") throw new Error("debía subir");
    expect(s.pesoSugerido).toBe(12);
  });

  it("sin series no sugiere nada", () => expect(sugerirProgresion([], banca).accion).toBe("sin-datos"));

  it("el redondeo siempre sube al menos un salto", () => expect(redondearCarga(20.2, 20, 2.5)).toBe(22.5));
});

describe("volumen por músculo", () => {
  const musculos = {
    banca: { principal: "pecho", secundarios: ["triceps", "hombro"] },
    curl: { principal: "biceps" },
  };
  it("cuenta 1 por principal y 0,5 por secundario, solo series efectivas", () => {
    const v = volumenPorMusculo(
      [
        { ejercicioId: "banca", peso: 60, reps: 8, rir: 2 },
        { ejercicioId: "banca", peso: 60, reps: 8, rir: 5 },
        { ejercicioId: "banca", peso: 40, reps: 8, calentamiento: true },
        { ejercicioId: "curl", peso: 12, reps: 10, rir: 1 },
      ],
      musculos,
    );
    expect(v).toEqual({ pecho: 1, triceps: 0.5, hombro: 0.5, biceps: 1 });
  });
  it("clasifica el rango 10-20", () => {
    expect(estadoVolumen(8)).toBe("bajo");
    expect(estadoVolumen(12)).toBe("en-rango");
    expect(estadoVolumen(22)).toBe("alto");
  });
});
