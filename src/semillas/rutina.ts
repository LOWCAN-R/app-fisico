/**
 * Rutina torso/pierna de 4 días (L, M, J, V) más sábado opcional de brazos.
 * Cada músculo se entrena 2 veces por semana con unas 10-12 series semanales
 * para empezar por la parte baja del rango de 10-20.
 */

export type EjercicioPlan = {
  ejercicioId: string;
  series: number;
  repsMin: number;
  repsMax: number;
  rirObjetivo: number;
  descanso: number; // segundos
};

export type DiaRutina = {
  id: string;
  /** 0 = lunes … 6 = domingo */
  dia: number;
  nombre: string;
  opcional: boolean;
  ejercicios: EjercicioPlan[];
};

const C = (ejercicioId: string, series: number, repsMin: number, repsMax: number, rir = 2): EjercicioPlan => ({
  ejercicioId,
  series,
  repsMin,
  repsMax,
  rirObjetivo: rir,
  descanso: 150,
});
const A = (ejercicioId: string, series: number, repsMin: number, repsMax: number, rir = 1): EjercicioPlan => ({
  ejercicioId,
  series,
  repsMin,
  repsMax,
  rirObjetivo: rir,
  descanso: 90,
});

export const RUTINA: DiaRutina[] = [
  {
    id: "torso-a",
    dia: 0,
    nombre: "Torso A",
    opcional: false,
    ejercicios: [
      C("press-banca", 4, 6, 10),
      C("remo-barra", 3, 6, 10),
      C("press-militar-mancuernas", 3, 8, 12),
      C("jalon", 3, 8, 12),
      A("elevaciones-laterales", 3, 10, 15),
      A("curl-barra", 2, 8, 12),
      A("triceps-polea", 2, 10, 15),
    ],
  },
  {
    id: "pierna-a",
    dia: 1,
    nombre: "Pierna A",
    opcional: false,
    ejercicios: [
      C("sentadilla", 3, 6, 10),
      C("peso-muerto-rumano", 3, 8, 10),
      C("prensa", 2, 10, 12),
      A("curl-femoral-tumbado", 3, 10, 12),
      A("gemelo-pie", 3, 10, 15),
      A("crunch-polea", 2, 10, 15),
    ],
  },
  {
    id: "torso-b",
    dia: 3,
    nombre: "Torso B",
    opcional: false,
    ejercicios: [
      C("press-inclinado-mancuernas", 3, 8, 12),
      C("dominadas", 3, 6, 10),
      C("remo-maquina", 3, 8, 12),
      A("aperturas-maquina", 3, 10, 15),
      A("face-pull", 2, 12, 15),
      A("curl-inclinado", 2, 8, 12),
      A("triceps-cabeza", 2, 10, 15),
    ],
  },
  {
    id: "pierna-b",
    dia: 4,
    nombre: "Pierna B",
    opcional: false,
    ejercicios: [
      C("hip-thrust", 3, 8, 12),
      C("sentadilla-hack", 3, 8, 12),
      A("extension-cuadriceps", 2, 10, 15),
      A("curl-femoral-sentado", 3, 10, 12),
      A("gemelo-sentado", 3, 10, 15),
      A("elevacion-piernas", 2, 10, 15),
    ],
  },
  {
    id: "brazos",
    dia: 5,
    nombre: "Brazos (opcional)",
    opcional: true,
    ejercicios: [
      A("curl-mancuernas", 3, 8, 12),
      A("curl-martillo", 2, 10, 12),
      C("press-cerrado", 3, 6, 10),
      A("press-frances", 2, 10, 12),
      A("elevaciones-polea", 2, 12, 15),
    ],
  },
];
