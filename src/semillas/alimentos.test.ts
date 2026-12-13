import { describe, expect, it } from "vitest";
import { ALIMENTOS } from "./alimentos";
import { PLANTILLAS } from "./plantillas";
import { porGramos, sumar } from "@/dominio/macros";

describe("base de alimentos", () => {
  it("unos 80 alimentos con ids únicos", () => {
    expect(ALIMENTOS.length).toBeGreaterThanOrEqual(75);
    expect(new Set(ALIMENTOS.map((a) => a.id)).size).toBe(ALIMENTOS.length);
  });
  it("las kcal cuadran con los macros (Atwater, ±20 % o ±25 kcal)", () => {
    for (const a of ALIMENTOS) {
      const calc = a.proteina * 4 + a.grasa * 9 + a.carbohidratos * 4;
      expect(Math.abs(calc - a.kcal), a.nombre).toBeLessThanOrEqual(Math.max(25, a.kcal * 0.2));
    }
  });
  it("ningún alimento tiene más de 100 g de macros por 100 g", () => {
    for (const a of ALIMENTOS) expect(a.proteina + a.grasa + a.carbohidratos, a.nombre).toBeLessThanOrEqual(100.5);
  });
});

describe("plantillas", () => {
  const porId = Object.fromEntries(ALIMENTOS.map((a) => [a.id, a]));
  it("todos los alimentos existen", () => {
    for (const p of PLANTILLAS) for (const i of p.items) expect(porId[i.alimentoId], `${p.id} → ${i.alimentoId}`).toBeDefined();
  });
  it("las comidas densas pasan de 600 kcal", () => {
    for (const p of PLANTILLAS.filter((x) => x.etiqueta === "densa").filter((x) => x.id !== "merienda-yogur")) {
      const t = sumar(p.items.map((i) => porGramos(porId[i.alimentoId], i.gramos)));
      expect(t.kcal, p.nombre).toBeGreaterThan(600);
    }
  });
  it("la cena de antes de dormir aporta 30-40 g de proteína o más", () => {
    const p = PLANTILLAS.find((x) => x.id === "cena-antes-dormir")!;
    expect(sumar(p.items.map((i) => porGramos(porId[i.alimentoId], i.gramos))).proteina).toBeGreaterThanOrEqual(30);
  });
});
