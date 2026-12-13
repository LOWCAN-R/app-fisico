/**
 * Base inicial de alimentos básicos. Valores aproximados por 100 g de porción comestible
 * (tablas de composición españolas y etiquetado habitual). Indica "cocido" o "crudo" cuando importa.
 * Editables desde la app.
 */
import type { Alimento } from "@/datos/tipos";

type Fila = [id: string, nombre: string, kcal: number, proteina: number, grasa: number, carbohidratos: number, racion?: number];

const F: Fila[] = [
  // Cereales, pan y tubérculos
  ["arroz-crudo", "Arroz blanco (crudo)", 354, 7, 0.6, 79, 80],
  ["arroz-cocido", "Arroz blanco (cocido)", 130, 2.7, 0.3, 28, 200],
  ["arroz-integral-crudo", "Arroz integral (crudo)", 350, 7.5, 2.7, 74, 80],
  ["pasta-cruda", "Pasta (cruda)", 357, 12.5, 1.5, 72, 100],
  ["pasta-cocida", "Pasta (cocida)", 155, 5.5, 0.9, 31, 250],
  ["pasta-integral-cruda", "Pasta integral (cruda)", 348, 14, 2.5, 64, 100],
  ["avena", "Copos de avena", 372, 13.5, 7, 59, 60],
  ["pan-blanco", "Pan blanco (barra)", 270, 9, 1.5, 54, 80],
  ["pan-integral", "Pan integral", 247, 10, 3, 43, 80],
  ["pan-molde", "Pan de molde", 265, 8.5, 4, 47, 60],
  ["tortitas-arroz", "Tortitas de arroz", 385, 8, 3, 81, 20],
  ["cuscus-crudo", "Cuscús (crudo)", 360, 12.5, 1.5, 73, 80],
  ["quinoa-cruda", "Quinoa (cruda)", 368, 14, 6, 64, 70],
  ["patata", "Patata (cruda)", 80, 2, 0.1, 17, 250],
  ["boniato", "Boniato (crudo)", 86, 1.6, 0.1, 20, 250],
  ["cereales-maiz", "Copos de maíz", 375, 7.5, 1, 84, 40],
  ["tortilla-trigo", "Tortilla de trigo (wrap)", 305, 8.5, 7.5, 50, 60],

  // Legumbres
  ["garbanzos-cocidos", "Garbanzos cocidos (bote, escurridos)", 125, 7, 2.5, 16, 200],
  ["lentejas-cocidas", "Lentejas cocidas (bote, escurridas)", 100, 7.5, 0.5, 14, 200],
  ["alubias-cocidas", "Alubias cocidas (bote, escurridas)", 95, 6.5, 0.5, 13, 200],
  ["lentejas-crudas", "Lentejas (crudas)", 330, 24, 1.5, 50, 80],
  ["garbanzos-crudos", "Garbanzos (crudos)", 345, 20, 6, 50, 80],

  // Carne, pescado y huevos
  ["pollo-pechuga", "Pechuga de pollo (cruda)", 112, 23, 1.5, 0, 150],
  ["pollo-muslo", "Muslo de pollo sin piel (crudo)", 130, 19, 6, 0, 150],
  ["pavo-pechuga", "Pechuga de pavo (cruda)", 105, 23, 1, 0, 150],
  ["fiambre-pavo", "Fiambre de pechuga de pavo", 100, 19, 1.5, 2, 60],
  ["ternera-magra", "Ternera magra (cruda)", 130, 21, 5, 0, 150],
  ["carne-picada-mixta", "Carne picada mixta (cruda)", 230, 17, 18, 0, 150],
  ["cerdo-lomo", "Lomo de cerdo (crudo)", 145, 21, 6.5, 0, 150],
  ["jamon-serrano", "Jamón serrano", 240, 30, 13, 0, 40],
  ["huevo", "Huevo entero", 143, 12.5, 10, 0.7, 60],
  ["clara-huevo", "Clara de huevo", 50, 11, 0.2, 0.7, 100],
  ["atun-natural", "Atún al natural (lata, escurrido)", 110, 25, 1, 0, 80],
  ["atun-aceite", "Atún en aceite de oliva (escurrido)", 190, 26, 9.5, 0, 80],
  ["salmon", "Salmón (crudo)", 200, 20, 13, 0, 150],
  ["merluza", "Merluza (cruda)", 80, 17, 1.5, 0, 150],
  ["sardinas-lata", "Sardinas en aceite (escurridas)", 210, 24, 12.5, 0, 80],
  ["gambas", "Gambas peladas (crudas)", 85, 19, 1, 0, 120],

  // Lácteos y bebidas vegetales
  ["leche-entera", "Leche entera", 64, 3.2, 3.6, 4.7, 250],
  ["leche-semi", "Leche semidesnatada", 46, 3.3, 1.6, 4.8, 250],
  ["leche-desnatada", "Leche desnatada", 35, 3.4, 0.2, 4.9, 250],
  ["yogur-griego", "Yogur griego natural", 115, 6, 9, 4, 125],
  ["yogur-natural", "Yogur natural", 60, 3.8, 3, 4.6, 125],
  ["yogur-proteico", "Yogur alto en proteína natural", 60, 10, 0.2, 4, 160],
  ["queso-fresco-batido", "Queso fresco batido 0 %", 46, 8, 0.2, 3.5, 250],
  ["requeson", "Requesón", 96, 11, 4, 3.5, 125],
  ["queso-fresco", "Queso fresco tipo Burgos", 175, 12.5, 13, 3, 80],
  ["queso-curado", "Queso curado", 410, 26, 34, 0.5, 30],
  ["mozzarella", "Mozzarella", 250, 18, 19, 1.5, 60],
  ["bebida-soja", "Bebida de soja", 40, 3.3, 1.8, 2.5, 250],

  // Frutas
  ["platano", "Plátano", 94, 1.2, 0.3, 21, 120],
  ["manzana", "Manzana", 53, 0.3, 0.2, 12, 180],
  ["naranja", "Naranja", 45, 0.9, 0.2, 9, 200],
  ["fresas", "Fresas", 35, 0.7, 0.3, 7, 150],
  ["uvas", "Uvas", 70, 0.7, 0.2, 16, 150],
  ["kiwi", "Kiwi", 60, 1, 0.5, 12, 100],
  ["pera", "Pera", 55, 0.4, 0.1, 12, 180],
  ["datiles", "Dátiles secos", 280, 2.5, 0.4, 66, 40],
  ["pasas", "Uvas pasas", 300, 3, 0.5, 70, 30],
  ["aguacate", "Aguacate", 160, 2, 15, 2, 100],

  // Verduras
  ["tomate", "Tomate", 20, 0.9, 0.2, 3.5, 150],
  ["lechuga", "Lechuga", 15, 1.3, 0.2, 1.5, 80],
  ["brocoli", "Brócoli", 34, 3, 0.4, 4, 200],
  ["espinacas", "Espinacas", 23, 2.9, 0.4, 1.5, 150],
  ["cebolla", "Cebolla", 35, 1.2, 0.2, 7, 100],
  ["pimiento", "Pimiento", 25, 1, 0.3, 4.5, 150],
  ["zanahoria", "Zanahoria", 38, 0.9, 0.2, 7.5, 100],
  ["calabacin", "Calabacín", 18, 1.5, 0.3, 2.5, 200],
  ["champinones", "Champiñones", 25, 3, 0.3, 1.5, 150],
  ["verduras-congeladas", "Menestra de verduras congelada", 40, 2.5, 0.4, 5.5, 200],
  ["tomate-frito", "Tomate frito", 80, 1.5, 3.5, 10, 60],

  // Grasas, frutos secos y otros
  ["aceite-oliva", "Aceite de oliva virgen extra", 899, 0, 99.9, 0, 10],
  ["almendras", "Almendras", 600, 21, 52, 6, 30],
  ["nueces", "Nueces", 680, 15, 65, 4, 30],
  ["cacahuetes", "Cacahuetes tostados", 590, 26, 49, 9, 30],
  ["crema-cacahuete", "Crema de cacahuete 100 %", 600, 25, 50, 12, 20],
  ["anacardos", "Anacardos", 580, 18, 46, 27, 30],
  ["chocolate-negro", "Chocolate negro 70 %", 580, 8, 43, 34, 20],
  ["miel", "Miel", 305, 0.4, 0, 76, 15],
  ["proteina-suero", "Proteína de suero en polvo", 390, 78, 6, 7, 30],
  ["caseina", "Caseína en polvo", 360, 80, 1.5, 6, 30],
  ["hummus", "Hummus", 290, 8, 24, 10, 50],
];

export const ALIMENTOS: Alimento[] = F.map(([id, nombre, kcal, proteina, grasa, carbohidratos, racion]) => ({
  id,
  nombre,
  kcal,
  proteina,
  grasa,
  carbohidratos,
  racion,
  origen: "base",
}));
