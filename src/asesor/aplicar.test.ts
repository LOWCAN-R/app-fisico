import { describe, expect, it } from "vitest";
import { leerAcciones } from "./aplicar";

describe("propuestas del asesor", () => {
  it("lee una comida, una carga y un objetivo pegados juntos", () => {
    const txt = [
      'CUADERNO-ACCION {"tipo":"comida","comida":2,"titulo":"Arroz con pollo","items":[{"alimentoId":"arroz-crudo","gramos":100},{"alimentoId":"pollo","gramos":180}]}',
      'basura',
      'CUADERNO-ACCION {"tipo":"carga","ejercicioId":"press-banca","peso":62.5,"repsMin":6,"repsMax":10,"nota":"RIR 2"}',
      'CUADERNO-ACCION {"tipo":"objetivo","kcal":3150.4,"proteina":140,"grasa":88,"carbohidratos":450,"motivo":"Peso estancado"}',
    ].join("\n");
    const a = leerAcciones(txt);
    expect(a.map((x) => x.tipo)).toEqual(["comida", "carga", "objetivo"]);
    expect(a[2]).toMatchObject({ kcal: 3150 });
  });

  it("descarta cifras absurdas o JSON roto", () => {
    expect(leerAcciones('CUADERNO-ACCION {"tipo":"objetivo","kcal":90000,"proteina":140,"grasa":88,"carbohidratos":450,"motivo":"x"}')).toEqual([]);
    expect(leerAcciones("CUADERNO-ACCION {roto")).toEqual([]);
    expect(leerAcciones('CUADERNO-ACCION {"tipo":"comida","comida":0,"titulo":"x","items":[]}')).toEqual([]);
  });
});
