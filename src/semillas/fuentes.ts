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
    clave: "schoenfeld2016",
    autores: "Schoenfeld BJ, Ogborn D, Krieger JW",
    anio: 2016,
    titulo: "Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy: A Systematic Review and Meta-Analysis",
    revista: "Sports Medicine, 46(11):1689-1697",
    doi: "10.1007/s40279-016-0543-8",
  },
  {
    clave: "schoenfeld2017",
    autores: "Schoenfeld BJ, Ogborn D, Krieger JW",
    anio: 2017,
    titulo:
      "Dose-response relationship between weekly resistance training volume and increases in muscle mass: A systematic review and meta-analysis",
    revista: "Journal of Sports Sciences, 35(11):1073-1082",
    doi: "10.1080/02640414.2016.1210197",
  },
  {
    clave: "refalo2023",
    autores: "Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ",
    anio: 2023,
    titulo:
      "Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy: A Systematic Review with Meta-analysis",
    revista: "Sports Medicine, 53(3):649-665",
    doi: "10.1007/s40279-022-01784-y",
  },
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
