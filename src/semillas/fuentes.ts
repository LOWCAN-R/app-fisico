/**
 * Todas las citas de la app. Cada recomendación apunta a una de estas claves.
 * Los DOI se verifican contra doi.org antes de usarse (ver LEEME.md).
 */
export type Fuente = {
  clave: string;
  autores: string;
  anio: number;
  titulo: string;
  revista: string;
  doi: string;
};

export const FUENTES: Fuente[] = [
  {
    clave: "morton2018",
    autores: "Morton RW, Murphy KT, McKellar SR, et al.",
    anio: 2018,
    titulo:
      "A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults",
    revista: "British Journal of Sports Medicine",
    doi: "10.1136/bjsports-2017-097608",
  },
];

export const fuente = (clave: string) => {
  const f = FUENTES.find((x) => x.clave === clave);
  if (!f) throw new Error(`Fuente desconocida: ${clave}`);
  return f;
};
