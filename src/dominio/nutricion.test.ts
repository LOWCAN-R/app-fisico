import { describe, expect, it } from "vitest";
import { edad, kcalObjetivo, mifflin } from "./energia";
import { avisosMacros, calcularMacros, kcalDe, porGramos, proteinaPorComida, sumar } from "./macros";
import { mediaMovil7, mediasSemanales, sugerirAjuste } from "./ajusteSemanal";
import { sumarDias } from "./fechas";

describe("energía", () => {
  it("Mifflin-St Jeor para Álvaro (64 kg, 185 cm, 19 años) ≈ 1.706 kcal", () =>
    expect(mifflin({ sexo: "hombre", pesoKg: 64, alturaCm: 185, edad: 19 })).toBeCloseTo(1706.25, 2));
  it("mujer resta 161", () => expect(mifflin({ sexo: "mujer", pesoKg: 60, alturaCm: 165, edad: 30 })).toBeCloseTo(1320.25, 2));
  it("objetivo con actividad moderada y superávit ≈ 3.050 kcal", () =>
    expect(kcalObjetivo({ sexo: "hombre", pesoKg: 64, alturaCm: 185, edad: 19, factorActividad: 1.55 })).toBe(3050));
  it("la edad cuenta el cumpleaños", () => {
    expect(edad("2007-06-01", "2026-05-31")).toBe(18);
    expect(edad("2007-06-01", "2026-06-01")).toBe(19);
  });
});

describe("macros", () => {
  const m = calcularMacros({ kcal: 3050, pesoKg: 64, proteinaGkg: 2.1, grasaPct: 26 });
  it("135 g de proteína, 88 g de grasa y el resto en carbohidratos", () => {
    expect(m.proteina).toBe(135);
    expect(m.grasa).toBe(88);
    expect(m.carbohidratos).toBe(430);
  });
  it("los macros suman las kcal objetivo (±10)", () => expect(Math.abs(kcalDe(m) - 3050)).toBeLessThanOrEqual(10));
  it("0,4 g/kg por comida", () => expect(proteinaPorComida(64)).toBe(26));
  it("sin avisos con objetivos dentro de la evidencia", () => expect(avisosMacros(m, 64)).toEqual([]));
  it("avisa si la proteína baja de 1,6 g/kg", () =>
    expect(avisosMacros({ ...m, proteina: 90 }, 64)[0].fuente).toBe("morton2018"));
  it("avisa si la grasa pasa del 35 %", () =>
    expect(avisosMacros({ ...m, grasa: 130 }, 64)[0].fuente).toBe("aragon2017"));
  it("calcula por gramos y suma", () => {
    const arroz = { kcal: 130, proteina: 2.7, grasa: 0.3, carbohidratos: 28 };
    expect(porGramos(arroz, 250)).toEqual({ kcal: 325, proteina: 6.8, grasa: 0.8, carbohidratos: 70 });
    expect(sumar([porGramos(arroz, 100), porGramos(arroz, 100)]).kcal).toBe(260);
  });
});

/** Genera pesos diarios desde un lunes con una subida semanal dada. */
function pesos(desde: string, semanas: number[], base = 64) {
  const out: { fecha: string; kg: number }[] = [];
  let kg = base;
  semanas.forEach((sube, s) => {
    for (let d = 0; d < 7; d++) out.push({ fecha: sumarDias(desde, s * 7 + d), kg: kg + (sube * d) / 7 });
    kg += sube;
  });
  return out;
}

describe("ajuste semanal", () => {
  const lunes = "2026-11-02";
  it("media de 7 días", () => {
    const p = [64, 64.2, 64.4, 64.1].map((kg, i) => ({ fecha: sumarDias(lunes, i), kg }));
    expect(mediaMovil7(p, sumarDias(lunes, 3))).toBeCloseTo(64.175, 3);
    expect(mediaMovil7(p.slice(0, 2), sumarDias(lunes, 1))).toBeNull();
  });
  it("agrupa por semanas de lunes a domingo", () => expect(mediasSemanales(pesos(lunes, [0.3, 0.3])).length).toBe(2));
  it("sin sugerencia si sube 0,3 kg/semana", () => expect(sugerirAjuste(pesos(lunes, [0.3, 0.3, 0.3]))).toBeNull());
  it("sugiere +kcal tras 2 semanas por debajo de 0,2 kg", () => {
    const a = sugerirAjuste(pesos(lunes, [0.1, 0.1, 0.1]));
    expect(a?.deltaKcal).toBe(150);
  });
  it("sugiere +200 si está perdiendo peso", () => expect(sugerirAjuste(pesos(lunes, [-0.1, -0.1, -0.1]))?.deltaKcal).toBe(200));
  it("con una sola semana lenta no sugiere nada", () => expect(sugerirAjuste(pesos(lunes, [0.3, 0.3, 0.1]))).toBeNull());
  it("sugiere −kcal si sube más de 0,5 kg en una semana", () => {
    const a = sugerirAjuste(pesos(lunes, [0.6, 0.6]));
    expect(a?.deltaKcal).toBe(-150);
  });
  it("no compara semanas que no son consecutivas", () => {
    const p = pesos(lunes, [0.1]).concat(pesos(sumarDias(lunes, 21), [0.1], 66));
    expect(sugerirAjuste(p)).toBeNull();
  });
});
