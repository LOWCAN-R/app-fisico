import type { Ejercicio } from "@/semillas/ejercicios";
import type { DiaRutina } from "@/semillas/rutina";

export type { Ejercicio, DiaRutina };

export type Perfil = {
  id: "yo";
  sexo: "hombre" | "mujer";
  fechaNacimiento: string; // AAAA-MM-DD
  alturaCm: number;
  pesoInicialKg: number;
  factorActividad: number;
  pesoObjetivoMin: number;
  pesoObjetivoMax: number;
  /** Ritmo de subida objetivo, % del peso corporal por semana. */
  ritmoSemanalPct: number;
  horasComidas: string[]; // "11:00"…
  horaEntreno: string;
  creatina: boolean;
  /** Parámetros de cálculo de objetivos. */
  proteinaGkg: number;
  grasaPct: number;
  superavit: number;
};

export type ObjetivoNutricion = {
  id?: number;
  desde: string; // clave de día
  kcal: number;
  proteina: number;
  grasa: number;
  carbohidratos: number;
  origen: "calculado" | "manual" | "ajuste";
};

export type Sesion = {
  id?: number;
  fecha: string; // clave de día
  diaRutinaId: string;
  nombre: string;
  inicio: number; // epoch ms
  fin?: number;
  notas?: string;
};

export type Serie = {
  id?: number;
  sesionId: number;
  fecha: string;
  ejercicioId: string;
  orden: number;
  peso: number;
  reps: number;
  rir: number | null;
  calentamiento: boolean;
};

export type Alimento = {
  id: string;
  nombre: string;
  kcal: number; // por 100 g
  proteina: number;
  grasa: number;
  carbohidratos: number;
  racion?: number; // g habituales
  favorito?: boolean;
  origen: "base" | "propio" | "off";
  codigoBarras?: string;
};

export type PlantillaComida = {
  id: string;
  nombre: string;
  etiqueta: "rapida" | "densa";
  items: { alimentoId: string; gramos: number }[];
};

export type RegistroComida = {
  id?: number;
  fecha: string;
  comida: number; // 0-3
  alimentoId: string;
  nombre: string;
  gramos: number;
  kcal: number;
  proteina: number;
  grasa: number;
  carbohidratos: number;
};

export type Peso = { fecha: string; kg: number };

export type Medidas = {
  fecha: string;
  brazo?: number;
  pecho?: number;
  cintura?: number;
  muslo?: number;
};

export type Foto = { id?: number; fecha: string; angulo: "frente" | "perfil" | "espalda"; imagen: Blob };

export type SugerenciaAjuste = {
  id?: number;
  semana: string; // lunes de la semana
  deltaKcal: number;
  motivo: string;
  estado: "pendiente" | "aceptada" | "descartada";
};

export type Suplementos = { fecha: string; creatina: boolean; cafeina?: boolean };
