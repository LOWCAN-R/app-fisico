import { describe, expect, it } from "vitest";
import { avisosRutina } from "./avisosRutina";

const n = (m: string) => m;
const p = (principal: "pecho" | "espalda", series: number, dia: number, extra = {}) => ({
  principal, secundarios: [], series, dia, repsMax: 10, rirObjetivo: 2, ...extra,
});

describe("avisos de rutina", () => {
  it("sin avisos para una rutina razonable", () =>
    expect(avisosRutina([p("pecho", 6, 0), p("pecho", 6, 3)], n)).toEqual([]));
  it("avisa de frecuencia 1", () =>
    expect(avisosRutina([p("pecho", 12, 0)], n)[0].fuente).toBe("schoenfeld2016"));
  it("avisa de volumen excesivo", () =>
    expect(avisosRutina([p("pecho", 14, 0), p("pecho", 14, 3)], n).map((a) => a.fuente)).toContain("schoenfeld2017"));
  it("avisa de RIR alto", () =>
    expect(avisosRutina([p("pecho", 6, 0, { rirObjetivo: 5 }), p("pecho", 6, 3)], n).map((a) => a.fuente)).toContain("refalo2023"));
});
