import Dexie, { type EntityTable } from "dexie";
import { EJERCICIOS } from "@/semillas/ejercicios";
import { RUTINA } from "@/semillas/rutina";
import { ALIMENTOS } from "@/semillas/alimentos";
import { PLANTILLAS } from "@/semillas/plantillas";
import { PERFIL_INICIAL, objetivoDesdePerfil } from "./perfil";
import { claveDia } from "@/dominio/fechas";
import type {
  Alimento,
  DiaRutina,
  Ejercicio,
  Foto,
  Medidas,
  ObjetivoNutricion,
  Perfil,
  Peso,
  PlantillaComida,
  RegistroComida,
  Serie,
  Sesion,
  SugerenciaAjuste,
  Suplementos,
} from "./tipos";

/**
 * Base de datos local (IndexedDB) con Dexie.
 * Es la única pieza que sabe dónde se guardan los datos: para añadir
 * sincronización más adelante basta con cambiar esta capa.
 */
export class BaseDatos extends Dexie {
  perfil!: EntityTable<Perfil, "id">;
  objetivosNutricion!: EntityTable<ObjetivoNutricion, "id">;
  ejercicios!: EntityTable<Ejercicio, "id">;
  diasRutina!: EntityTable<DiaRutina, "id">;
  sesiones!: EntityTable<Sesion, "id">;
  series!: EntityTable<Serie, "id">;
  alimentos!: EntityTable<Alimento, "id">;
  plantillasComida!: EntityTable<PlantillaComida, "id">;
  registrosComida!: EntityTable<RegistroComida, "id">;
  pesos!: EntityTable<Peso, "fecha">;
  medidas!: EntityTable<Medidas, "fecha">;
  fotos!: EntityTable<Foto, "id">;
  sugerenciasAjuste!: EntityTable<SugerenciaAjuste, "id">;
  suplementos!: EntityTable<Suplementos, "fecha">;

  constructor(nombre = "cuaderno") {
    super(nombre);
    this.version(1).stores({
      perfil: "id",
      objetivosNutricion: "++id, desde",
      ejercicios: "id, principal, patron",
      diasRutina: "id, dia",
      sesiones: "++id, fecha, diaRutinaId",
      series: "++id, sesionId, ejercicioId, fecha, [ejercicioId+fecha]",
      alimentos: "id, nombre, codigoBarras, favorito",
      plantillasComida: "id, etiqueta",
      registrosComida: "++id, fecha, [fecha+comida]",
      pesos: "fecha",
      medidas: "fecha",
      fotos: "++id, fecha",
      sugerenciasAjuste: "++id, semana, estado",
      suplementos: "fecha",
    });

    // Datos iniciales la primera vez que se abre la app.
    this.on("populate", (tx) => {
      tx.table("ejercicios").bulkAdd(EJERCICIOS);
      tx.table("diasRutina").bulkAdd(RUTINA);
      tx.table("alimentos").bulkAdd(ALIMENTOS);
      tx.table("plantillasComida").bulkAdd(PLANTILLAS);
      tx.table("perfil").add(PERFIL_INICIAL);
      tx.table("objetivosNutricion").add(objetivoDesdePerfil(PERFIL_INICIAL, PERFIL_INICIAL.pesoInicialKg, claveDia(), "calculado"));
    });
  }
}

let instancia: BaseDatos | null = null;

/** Abre la base de datos solo en el navegador. */
export function db(): BaseDatos {
  if (typeof window === "undefined") throw new Error("La base de datos solo existe en el navegador");
  instancia ??= new BaseDatos();
  return instancia;
}
