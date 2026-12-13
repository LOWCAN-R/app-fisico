import type { PlantillaComida } from "@/datos/tipos";

/** Comidas rápidas de cocinar y comidas densas en calorías, editables. */
export const PLANTILLAS: PlantillaComida[] = [
  {
    id: "desayuno-avena",
    nombre: "Avena con leche, plátano y crema de cacahuete",
    etiqueta: "densa",
    items: [
      { alimentoId: "avena", gramos: 80 },
      { alimentoId: "leche-entera", gramos: 300 },
      { alimentoId: "platano", gramos: 120 },
      { alimentoId: "crema-cacahuete", gramos: 20 },
    ],
  },
  {
    id: "batido-denso",
    nombre: "Batido denso (leche, avena, plátano, cacahuete)",
    etiqueta: "densa",
    items: [
      { alimentoId: "leche-entera", gramos: 400 },
      { alimentoId: "avena", gramos: 60 },
      { alimentoId: "platano", gramos: 120 },
      { alimentoId: "crema-cacahuete", gramos: 30 },
      { alimentoId: "miel", gramos: 15 },
    ],
  },
  {
    id: "arroz-pollo",
    nombre: "Arroz con pollo y verduras",
    etiqueta: "rapida",
    items: [
      { alimentoId: "arroz-crudo", gramos: 120 },
      { alimentoId: "pollo-pechuga", gramos: 180 },
      { alimentoId: "verduras-congeladas", gramos: 150 },
      { alimentoId: "aceite-oliva", gramos: 15 },
    ],
  },
  {
    id: "pasta-atun",
    nombre: "Pasta con atún y tomate",
    etiqueta: "rapida",
    items: [
      { alimentoId: "pasta-cruda", gramos: 130 },
      { alimentoId: "atun-aceite", gramos: 80 },
      { alimentoId: "tomate-frito", gramos: 80 },
      { alimentoId: "queso-curado", gramos: 15 },
    ],
  },
  {
    id: "garbanzos-huevo",
    nombre: "Garbanzos de bote salteados con huevo y espinacas",
    etiqueta: "rapida",
    items: [
      { alimentoId: "garbanzos-cocidos", gramos: 250 },
      { alimentoId: "huevo", gramos: 120 },
      { alimentoId: "espinacas", gramos: 100 },
      { alimentoId: "aceite-oliva", gramos: 15 },
    ],
  },
  {
    id: "merienda-yogur",
    nombre: "Yogur griego con frutos secos y miel",
    etiqueta: "densa",
    items: [
      { alimentoId: "yogur-griego", gramos: 250 },
      { alimentoId: "nueces", gramos: 30 },
      { alimentoId: "miel", gramos: 15 },
    ],
  },
  {
    id: "bocadillo",
    nombre: "Bocadillo de jamón y aceite con fruta",
    etiqueta: "rapida",
    items: [
      { alimentoId: "pan-blanco", gramos: 120 },
      { alimentoId: "jamon-serrano", gramos: 50 },
      { alimentoId: "aceite-oliva", gramos: 10 },
      { alimentoId: "tomate", gramos: 60 },
      { alimentoId: "manzana", gramos: 180 },
    ],
  },
  {
    id: "cena-antes-dormir",
    nombre: "Cena con lácteos antes de dormir (queso batido, avena, fruta)",
    etiqueta: "rapida",
    items: [
      { alimentoId: "queso-fresco-batido", gramos: 400 },
      { alimentoId: "avena", gramos: 50 },
      { alimentoId: "fresas", gramos: 150 },
      { alimentoId: "almendras", gramos: 20 },
    ],
  },
];
