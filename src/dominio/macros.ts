/**
 * Macronutrientes a partir de las kcal objetivo.
 * Proteína en g/kg; grasa en % de las kcal; el resto, carbohidratos.
 */

export type Macros = { kcal: number; proteina: number; grasa: number; carbohidratos: number };

export function calcularMacros({
  kcal,
  pesoKg,
  proteinaGkg,
  grasaPct,
}: {
  kcal: number;
  pesoKg: number;
  proteinaGkg: number;
  grasaPct: number;
}): Macros {
  const proteina = Math.round((pesoKg * proteinaGkg) / 5) * 5;
  const grasa = Math.round((kcal * grasaPct) / 100 / 9);
  const carbohidratos = Math.max(0, Math.round((kcal - proteina * 4 - grasa * 9) / 4));
  return { kcal, proteina, grasa, carbohidratos };
}

/** kcal de unos macros (4/9/4). */
export const kcalDe = (m: Omit<Macros, "kcal">) => m.proteina * 4 + m.grasa * 9 + m.carbohidratos * 4;

/** Proteína por comida recomendada: ~0,4 g/kg en 4 comidas. */
export const proteinaPorComida = (pesoKg: number) => Math.round(pesoKg * 0.4);

export type AvisoMacros = { texto: string; fuente: string };

/** Notas discretas si los objetivos se salen de la evidencia. No bloquean. */
export function avisosMacros(m: Macros, pesoKg: number): AvisoMacros[] {
  const a: AvisoMacros[] = [];
  const gkg = m.proteina / pesoKg;
  if (gkg < 1.6)
    a.push({ texto: `Proteína a ${gkg.toFixed(1).replace(".", ",")} g/kg: por debajo de 1,6 g/kg puedes ganar menos músculo.`, fuente: "morton2018" });
  if (gkg > 2.2)
    a.push({ texto: `Proteína a ${gkg.toFixed(1).replace(".", ",")} g/kg: por encima de 2,2 g/kg no hay beneficio claro y quita sitio a los carbohidratos.`, fuente: "schoenfeld2018" });
  const pct = (m.grasa * 9 * 100) / m.kcal;
  if (pct < 20) a.push({ texto: `Grasa al ${Math.round(pct)} %: por debajo del 20 % es una dieta muy baja en grasa.`, fuente: "aragon2017" });
  if (pct > 35) a.push({ texto: `Grasa al ${Math.round(pct)} %: por encima del 35 % quedan pocos carbohidratos para entrenar.`, fuente: "aragon2017" });
  return a;
}

/** Suma de nutrientes de un alimento por 100 g para unos gramos. */
export function porGramos(
  a: { kcal: number; proteina: number; grasa: number; carbohidratos: number },
  gramos: number,
): Macros {
  const f = gramos / 100;
  const r = (n: number) => Math.round(n * f * 10) / 10;
  return { kcal: Math.round(a.kcal * f), proteina: r(a.proteina), grasa: r(a.grasa), carbohidratos: r(a.carbohidratos) };
}

export function sumar(lista: Macros[]): Macros {
  const s = lista.reduce(
    (t, m) => ({
      kcal: t.kcal + m.kcal,
      proteina: t.proteina + m.proteina,
      grasa: t.grasa + m.grasa,
      carbohidratos: t.carbohidratos + m.carbohidratos,
    }),
    { kcal: 0, proteina: 0, grasa: 0, carbohidratos: 0 },
  );
  const r = (n: number) => Math.round(n * 10) / 10;
  return { kcal: Math.round(s.kcal), proteina: r(s.proteina), grasa: r(s.grasa), carbohidratos: r(s.carbohidratos) };
}
