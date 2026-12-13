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
  /** Tipo de estudio, para que se vea el peso de la evidencia. */
  tipo: "Meta-análisis" | "Posición ISSN" | "Revisión" | "Revisión narrativa" | "Estudio de validación";
  /** Qué respalda dentro de la app. */
  respalda: string;
};

export const FUENTES: Fuente[] = [
  // Entrenamiento
  {
    clave: "schoenfeld2016",
    autores: "Schoenfeld BJ, Ogborn D, Krieger JW",
    anio: 2016,
    titulo: "Effects of Resistance Training Frequency on Measures of Muscle Hypertrophy: A Systematic Review and Meta-Analysis",
    revista: "Sports Medicine, 46(11):1689-1697",
    doi: "10.1007/s40279-016-0543-8",
    tipo: "Meta-análisis",
    respalda: "Entrenar cada músculo 2 veces por semana da más hipertrofia que 1 vez con el mismo volumen.",
  },
  {
    clave: "schoenfeld2017",
    autores: "Schoenfeld BJ, Ogborn D, Krieger JW",
    anio: 2017,
    titulo:
      "Dose-response relationship between weekly resistance training volume and increases in muscle mass: A systematic review and meta-analysis",
    revista: "Journal of Sports Sciences, 35(11):1073-1082",
    doi: "10.1080/02640414.2016.1210197",
    tipo: "Meta-análisis",
    respalda: "Más series semanales se asocian a más hipertrofia; 10 o más por músculo dan mejores resultados. Hay pocos datos por encima de 20.",
  },
  {
    clave: "refalo2023",
    autores: "Refalo MC, Helms ER, Trexler ET, Hamilton DL, Fyfe JJ",
    anio: 2023,
    titulo:
      "Influence of Resistance Training Proximity-to-Failure on Skeletal Muscle Hypertrophy: A Systematic Review with Meta-analysis",
    revista: "Sports Medicine, 53(3):649-665",
    doi: "10.1007/s40279-022-01784-y",
    tipo: "Meta-análisis",
    respalda: "Llegar al fallo no es superior a quedarse cerca de él; las series cercanas al fallo (0-3 RIR) son las que más estimulan.",
  },

  // Energía
  {
    clave: "mifflin1990",
    autores: "Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO",
    anio: 1990,
    titulo: "A new predictive equation for resting energy expenditure in healthy individuals",
    revista: "American Journal of Clinical Nutrition, 51(2):241-247",
    doi: "10.1093/ajcn/51.2.241",
    tipo: "Estudio de validación",
    respalda: "Fórmula del gasto en reposo: 10 × peso + 6,25 × altura − 5 × edad + 5 (hombres) o −161 (mujeres).",
  },
  {
    clave: "iraki2019",
    autores: "Iraki J, Fitschen P, Espinar S, Helms E",
    anio: 2019,
    titulo: "Nutrition Recommendations for Bodybuilders in the Off-Season: A Narrative Review",
    revista: "Sports, 7(7):154",
    doi: "10.3390/sports7070154",
    tipo: "Revisión narrativa",
    respalda: "Subir un 0,25-0,5 % del peso corporal por semana en principiantes e intermedios.",
  },
  {
    clave: "slater2019",
    autores: "Slater GJ, Dieter BP, Marsh DJ, Helms ER, Shaw G, Iraki J",
    anio: 2019,
    titulo: "Is an Energy Surplus Required to Maximize Skeletal Muscle Hypertrophy Associated With Resistance Training",
    revista: "Frontiers in Nutrition, 6:131",
    doi: "10.3389/fnut.2019.00131",
    tipo: "Revisión",
    respalda: "Empezar con un superávit moderado de unas 360-480 kcal/día (1.500-2.000 kJ) y ajustarlo según la evolución.",
  },

  // Proteína
  {
    clave: "morton2018",
    autores: "Morton RW, Murphy KT, McKellar SR, et al.",
    anio: 2018,
    titulo:
      "A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults",
    revista: "British Journal of Sports Medicine, 52(6):376-384",
    doi: "10.1136/bjsports-2017-097608",
    tipo: "Meta-análisis",
    respalda: "Por encima de unos 1,6 g/kg/día de proteína el beneficio adicional deja de ser claro (IC 95 %: 1,03-2,20).",
  },
  {
    clave: "schoenfeld2018",
    autores: "Schoenfeld BJ, Aragon AA",
    anio: 2018,
    titulo: "How much protein can the body use in a single meal for muscle-building? Implications for daily protein distribution",
    revista: "Journal of the International Society of Sports Nutrition, 15:10",
    doi: "10.1186/s12970-018-0215-1",
    tipo: "Revisión",
    respalda: "Unos 0,4 g/kg por comida en al menos 4 comidas; rango diario de 1,6 a 2,2 g/kg.",
  },
  {
    clave: "jager2017",
    autores: "Jäger R, Kerksick CM, Campbell BI, et al.",
    anio: 2017,
    titulo: "International Society of Sports Nutrition Position Stand: protein and exercise",
    revista: "Journal of the International Society of Sports Nutrition, 14:20",
    doi: "10.1186/s12970-017-0177-8",
    tipo: "Posición ISSN",
    respalda:
      "1,4-2,0 g/kg/día bastan a la mayoría de personas que entrenan; la proteína en polvo es una forma práctica, no imprescindible; 30-40 g de caseína antes de dormir aumentan la síntesis nocturna.",
  },
  {
    clave: "snijders2019",
    autores: "Snijders T, Trommelen J, Kouw IWK, et al.",
    anio: 2019,
    titulo: "The Impact of Pre-sleep Protein Ingestion on the Skeletal Muscle Adaptive Response to Exercise in Humans: An Update",
    revista: "Frontiers in Nutrition, 6:17",
    doi: "10.3389/fnut.2019.00017",
    tipo: "Revisión",
    respalda: "Unos 30 g de proteína antes de dormir aumentan la síntesis muscular nocturna en jóvenes que entrenan.",
  },

  // Grasa, carbohidratos y reparto
  {
    clave: "aragon2017",
    autores: "Aragon AA, Schoenfeld BJ, Wildman R, et al.",
    anio: 2017,
    titulo: "International society of sports nutrition position stand: diets and body composition",
    revista: "Journal of the International Society of Sports Nutrition, 14:16",
    doi: "10.1186/s12970-017-0174-y",
    tipo: "Posición ISSN",
    respalda: "Ganar masa muscular requiere un superávit sostenido; una dieta con 20-35 % de grasa se considera baja en grasa (rango de referencia).",
  },
  {
    clave: "kerksick2017",
    autores: "Kerksick CM, Arent S, Schoenfeld BJ, et al.",
    anio: 2017,
    titulo: "International society of sports nutrition position stand: nutrient timing",
    revista: "Journal of the International Society of Sports Nutrition, 14:33",
    doi: "10.1186/s12970-017-0189-4",
    tipo: "Posición ISSN",
    respalda: "Proteína y carbohidratos alrededor del entreno ayudan, pero el total diario de proteína importa más que la hora exacta.",
  },

  // Suplementos
  {
    clave: "kreider2017",
    autores: "Kreider RB, Kalman DS, Antonio J, et al.",
    anio: 2017,
    titulo:
      "International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine",
    revista: "Journal of the International Society of Sports Nutrition, 14:18",
    doi: "10.1186/s12970-017-0173-z",
    tipo: "Posición ISSN",
    respalda: "3-5 g/día de creatina monohidrato mantienen los depósitos altos; es segura en personas sanas.",
  },
  {
    clave: "guest2021",
    autores: "Guest NS, VanDusseldorp TA, Nelson MT, et al.",
    anio: 2021,
    titulo: "International society of sports nutrition position stand: caffeine and exercise performance",
    revista: "Journal of the International Society of Sports Nutrition, 18:1",
    doi: "10.1186/s12970-020-00383-4",
    tipo: "Posición ISSN",
    respalda: "3-6 mg/kg unos 60 minutos antes mejoran el rendimiento; puede alterar el sueño en algunas personas.",
  },
];

export const fuente = (clave: string) => {
  const f = FUENTES.find((x) => x.clave === clave);
  if (!f) throw new Error(`Fuente desconocida: ${clave}`);
  return f;
};
