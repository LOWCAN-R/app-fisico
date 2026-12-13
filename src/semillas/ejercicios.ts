import type { TipoEjercicio } from "@/dominio/progresion";

export type Musculo =
  | "pecho"
  | "espalda"
  | "hombro"
  | "biceps"
  | "triceps"
  | "cuadriceps"
  | "isquios"
  | "gluteo"
  | "gemelo"
  | "abdomen";

export const NOMBRE_MUSCULO: Record<Musculo, string> = {
  pecho: "Pecho",
  espalda: "Espalda",
  hombro: "Hombro",
  biceps: "Bíceps",
  triceps: "Tríceps",
  cuadriceps: "Cuádriceps",
  isquios: "Isquiosurales",
  gluteo: "Glúteo",
  gemelo: "Gemelo",
  abdomen: "Abdomen",
};

export type Ejercicio = {
  id: string;
  nombre: string;
  principal: Musculo;
  secundarios: Musculo[];
  /** Ejercicios con el mismo patrón son alternativas entre sí. */
  patron: string;
  tipo: TipoEjercicio;
  /** Salto mínimo de carga en kg. */
  salto: number;
  errores: string[];
  alternativas: string[];
  propio?: boolean;
};

const E = (
  id: string,
  nombre: string,
  principal: Musculo,
  secundarios: Musculo[],
  patron: string,
  tipo: TipoEjercicio,
  salto: number,
  errores: string[],
  alternativas: string[],
): Ejercicio => ({ id, nombre, principal, secundarios, patron, tipo, salto, errores, alternativas });

export const EJERCICIOS: Ejercicio[] = [
  // Empuje horizontal
  E("press-banca", "Press banca con barra", "pecho", ["triceps", "hombro"], "empuje-horizontal", "compuesto", 2.5,
    ["Rebotar la barra en el pecho", "Despegar los glúteos del banco", "Bajar solo media repetición", "Codos abiertos a 90° (molestia en hombro)"],
    ["press-mancuernas", "press-maquina", "fondos"]),
  E("press-mancuernas", "Press banca con mancuernas", "pecho", ["triceps", "hombro"], "empuje-horizontal", "compuesto", 2,
    ["Recorrido corto abajo", "Chocar las mancuernas arriba perdiendo tensión", "Perder la retracción escapular"],
    ["press-banca", "press-maquina", "press-inclinado-mancuernas"]),
  E("press-maquina", "Press de pecho en máquina", "pecho", ["triceps", "hombro"], "empuje-horizontal", "compuesto", 2.5,
    ["Asiento mal ajustado (agarres por encima del pecho)", "Bloquear de golpe los codos"],
    ["press-banca", "press-mancuernas"]),
  E("press-inclinado-mancuernas", "Press inclinado con mancuernas", "pecho", ["hombro", "triceps"], "empuje-inclinado", "compuesto", 2,
    ["Banco demasiado inclinado (pasa a ser hombro)", "Recorrido corto abajo"],
    ["press-inclinado-barra", "press-inclinado-maquina"]),
  E("press-inclinado-barra", "Press inclinado con barra", "pecho", ["hombro", "triceps"], "empuje-inclinado", "compuesto", 2.5,
    ["Arquear en exceso para convertirlo en press plano", "Rebotar la barra"],
    ["press-inclinado-mancuernas", "press-inclinado-maquina"]),
  E("press-inclinado-maquina", "Press inclinado en máquina", "pecho", ["hombro", "triceps"], "empuje-inclinado", "compuesto", 2.5,
    ["Asiento mal ajustado", "Recorrido corto"],
    ["press-inclinado-mancuernas", "press-inclinado-barra"]),
  E("fondos", "Fondos en paralelas", "pecho", ["triceps", "hombro"], "empuje-horizontal", "compuesto", 2.5,
    ["Bajar demasiado con hombros adelantados", "Balancearse con impulso"],
    ["press-banca", "press-mancuernas"]),
  E("aperturas-maquina", "Aperturas en máquina (pec deck)", "pecho", [], "aperturas", "aislamiento", 2.5,
    ["Doblar los codos y convertirlo en press", "Soltar el peso de golpe al volver"],
    ["aperturas-polea", "aperturas-mancuernas"]),
  E("aperturas-polea", "Cruces en polea", "pecho", [], "aperturas", "aislamiento", 2.5,
    ["Usar impulso del tronco", "Rango corto en el estiramiento"],
    ["aperturas-maquina", "aperturas-mancuernas"]),
  E("aperturas-mancuernas", "Aperturas con mancuernas", "pecho", [], "aperturas", "aislamiento", 2,
    ["Bajar demasiado con codos rectos", "Cerrar arriba sin tensión"],
    ["aperturas-maquina", "aperturas-polea"]),

  // Tirón horizontal
  E("remo-barra", "Remo con barra", "espalda", ["biceps"], "tiron-horizontal", "compuesto", 2.5,
    ["Tirar con impulso de cadera", "Torso cada vez más vertical", "Encoger hombros en lugar de llevar codos atrás"],
    ["remo-mancuerna", "remo-maquina", "remo-t"]),
  E("remo-mancuerna", "Remo con mancuerna a una mano", "espalda", ["biceps"], "tiron-horizontal", "compuesto", 2,
    ["Rotar el tronco para subir más peso", "Recorrido corto abajo"],
    ["remo-barra", "remo-maquina", "remo-t"]),
  E("remo-maquina", "Remo en máquina con apoyo en pecho", "espalda", ["biceps"], "tiron-horizontal", "compuesto", 2.5,
    ["Separar el pecho del apoyo", "No extender del todo los brazos"],
    ["remo-barra", "remo-mancuerna", "remo-polea"]),
  E("remo-t", "Remo en T", "espalda", ["biceps"], "tiron-horizontal", "compuesto", 2.5,
    ["Tirar con la zona lumbar", "Recorrido corto"],
    ["remo-barra", "remo-mancuerna", "remo-maquina"]),
  E("remo-polea", "Remo sentado en polea", "espalda", ["biceps"], "tiron-horizontal", "compuesto", 2.5,
    ["Balancear el tronco atrás y adelante", "No dejar que los omóplatos se separen al volver"],
    ["remo-maquina", "remo-mancuerna"]),

  // Tirón vertical
  E("jalon", "Jalón al pecho", "espalda", ["biceps"], "tiron-vertical", "compuesto", 2.5,
    ["Echarse muy atrás y convertirlo en remo", "Subir sin controlar", "Bajar solo hasta la barbilla"],
    ["dominadas", "jalon-unilateral", "jalon-neutro"]),
  E("dominadas", "Dominadas", "espalda", ["biceps"], "tiron-vertical", "compuesto", 2.5,
    ["Kipping (balanceo)", "No extender los brazos abajo"],
    ["jalon", "jalon-neutro"]),
  E("jalon-neutro", "Jalón con agarre neutro", "espalda", ["biceps"], "tiron-vertical", "compuesto", 2.5,
    ["Tirar con impulso", "Recorrido corto arriba"],
    ["jalon", "dominadas"]),
  E("jalon-unilateral", "Jalón a una mano en polea", "espalda", ["biceps"], "tiron-vertical", "compuesto", 1.25,
    ["Rotar el tronco", "No estirar arriba"],
    ["jalon", "jalon-neutro"]),

  // Hombro
  E("press-militar-mancuernas", "Press militar con mancuernas", "hombro", ["triceps"], "empuje-vertical", "compuesto", 2,
    ["Arquear la zona lumbar", "Bajar solo hasta las orejas"],
    ["press-militar-barra", "press-hombro-maquina"]),
  E("press-militar-barra", "Press militar con barra", "hombro", ["triceps"], "empuje-vertical", "compuesto", 2.5,
    ["Impulso con piernas", "Hiperextender la espalda"],
    ["press-militar-mancuernas", "press-hombro-maquina"]),
  E("press-hombro-maquina", "Press de hombro en máquina", "hombro", ["triceps"], "empuje-vertical", "compuesto", 2.5,
    ["Asiento mal ajustado", "Recorrido corto"],
    ["press-militar-mancuernas", "press-militar-barra"]),
  E("elevaciones-laterales", "Elevaciones laterales con mancuernas", "hombro", [], "elevacion-lateral", "aislamiento", 1,
    ["Balancear el cuerpo para subir", "Subir por encima del hombro encogiendo trapecio"],
    ["elevaciones-polea", "elevaciones-maquina"]),
  E("elevaciones-polea", "Elevación lateral en polea", "hombro", [], "elevacion-lateral", "aislamiento", 1.25,
    ["Tirar con el trapecio", "Impulso"], ["elevaciones-laterales", "elevaciones-maquina"]),
  E("elevaciones-maquina", "Elevaciones laterales en máquina", "hombro", [], "elevacion-lateral", "aislamiento", 2.5,
    ["Eje de la máquina desalineado con el hombro"], ["elevaciones-laterales", "elevaciones-polea"]),
  E("face-pull", "Face pull en polea", "hombro", ["espalda"], "deltoides-posterior", "aislamiento", 2.5,
    ["Tirar con la zona lumbar", "Usar demasiado peso y acortar el recorrido"],
    ["pajaros", "posterior-maquina"]),
  E("pajaros", "Pájaros con mancuernas", "hombro", ["espalda"], "deltoides-posterior", "aislamiento", 1,
    ["Convertirlo en remo doblando codos", "Impulso"], ["face-pull", "posterior-maquina"]),
  E("posterior-maquina", "Deltoides posterior en máquina", "hombro", ["espalda"], "deltoides-posterior", "aislamiento", 2.5,
    ["Encoger hombros"], ["face-pull", "pajaros"]),

  // Brazos
  E("curl-barra", "Curl con barra", "biceps", [], "curl", "aislamiento", 2.5,
    ["Balanceo del tronco", "Codos adelantándose", "No extender del todo abajo"],
    ["curl-mancuernas", "curl-polea", "curl-inclinado"]),
  E("curl-mancuernas", "Curl con mancuernas", "biceps", [], "curl", "aislamiento", 2,
    ["Impulso", "Recorrido corto"], ["curl-barra", "curl-polea", "curl-inclinado"]),
  E("curl-inclinado", "Curl inclinado con mancuernas", "biceps", [], "curl", "aislamiento", 2,
    ["Adelantar los codos", "Despegar la espalda del banco"], ["curl-mancuernas", "curl-polea"]),
  E("curl-polea", "Curl en polea", "biceps", [], "curl", "aislamiento", 2.5,
    ["Mover los codos"], ["curl-barra", "curl-mancuernas"]),
  E("curl-martillo", "Curl martillo", "biceps", [], "curl-martillo", "aislamiento", 2,
    ["Impulso", "Codos sueltos"], ["curl-mancuernas", "curl-polea"]),
  E("triceps-polea", "Extensión de tríceps en polea", "triceps", [], "extension-triceps", "aislamiento", 2.5,
    ["Separar los codos del cuerpo", "Inclinarse para empujar con el tronco"],
    ["triceps-cabeza", "press-frances"]),
  E("triceps-cabeza", "Extensión de tríceps sobre la cabeza en polea", "triceps", [], "extension-triceps", "aislamiento", 2.5,
    ["Abrir los codos", "Recorrido corto atrás"], ["triceps-polea", "press-frances"]),
  E("press-frances", "Press francés con barra Z", "triceps", [], "extension-triceps", "aislamiento", 2.5,
    ["Llevar la barra hacia el pecho (se vuelve un press)", "Codos abiertos"],
    ["triceps-cabeza", "triceps-polea"]),
  E("press-cerrado", "Press banca agarre cerrado", "triceps", ["pecho", "hombro"], "empuje-cerrado", "compuesto", 2.5,
    ["Agarre demasiado estrecho (muñecas)", "Rebotar"], ["fondos", "triceps-polea"]),

  // Pierna
  E("sentadilla", "Sentadilla con barra", "cuadriceps", ["gluteo"], "sentadilla", "compuesto", 2.5,
    ["Profundidad insuficiente", "Rodillas hacia dentro", "Talones que se levantan", "Rebote sin control abajo"],
    ["sentadilla-hack", "prensa", "sentadilla-bulgara"]),
  E("sentadilla-hack", "Sentadilla hack en máquina", "cuadriceps", ["gluteo"], "sentadilla", "compuesto", 2.5,
    ["Recorrido corto", "Despegar la espalda del respaldo"], ["sentadilla", "prensa"]),
  E("prensa", "Prensa de piernas", "cuadriceps", ["gluteo"], "sentadilla", "compuesto", 5,
    ["Bajar tan poco que no se doblan las rodillas", "Levantar la pelvis del asiento abajo", "Bloquear las rodillas de golpe"],
    ["sentadilla-hack", "sentadilla"]),
  E("sentadilla-bulgara", "Sentadilla búlgara", "cuadriceps", ["gluteo"], "unilateral", "compuesto", 2,
    ["Pie delantero demasiado cerca", "Perder el equilibrio por ir rápido"], ["zancadas", "prensa"]),
  E("zancadas", "Zancadas caminando", "cuadriceps", ["gluteo"], "unilateral", "compuesto", 2,
    ["Pasos demasiado cortos", "Rodilla que se va hacia dentro"], ["sentadilla-bulgara", "prensa"]),
  E("extension-cuadriceps", "Extensión de cuádriceps", "cuadriceps", [], "extension-rodilla", "aislamiento", 2.5,
    ["Patada con impulso", "No llegar a extender del todo"], ["sentadilla-hack"]),
  E("peso-muerto-rumano", "Peso muerto rumano", "isquios", ["gluteo", "espalda"], "bisagra", "compuesto", 2.5,
    ["Redondear la espalda", "Doblar mucho las rodillas (se vuelve sentadilla)", "Bajar sin notar el estiramiento"],
    ["peso-muerto-mancuernas", "hip-thrust"]),
  E("peso-muerto-mancuernas", "Peso muerto rumano con mancuernas", "isquios", ["gluteo"], "bisagra", "compuesto", 2,
    ["Redondear la espalda", "Mancuernas lejos de las piernas"], ["peso-muerto-rumano"]),
  E("curl-femoral-tumbado", "Curl femoral tumbado", "isquios", [], "curl-femoral", "aislamiento", 2.5,
    ["Levantar la cadera del banco", "Soltar el peso al bajar"], ["curl-femoral-sentado"]),
  E("curl-femoral-sentado", "Curl femoral sentado", "isquios", [], "curl-femoral", "aislamiento", 2.5,
    ["Asiento mal ajustado", "Recorrido corto"], ["curl-femoral-tumbado"]),
  E("hip-thrust", "Hip thrust con barra", "gluteo", ["isquios"], "empuje-cadera", "compuesto", 2.5,
    ["Hiperextender la zona lumbar arriba", "Pies demasiado lejos"], ["hip-thrust-maquina", "peso-muerto-rumano"]),
  E("hip-thrust-maquina", "Hip thrust en máquina", "gluteo", ["isquios"], "empuje-cadera", "compuesto", 2.5,
    ["Recorrido corto arriba"], ["hip-thrust"]),
  E("gemelo-pie", "Elevación de gemelos de pie", "gemelo", [], "gemelo", "aislamiento", 2.5,
    ["Rebotar abajo sin pausa", "Recorrido corto"], ["gemelo-sentado", "gemelo-prensa"]),
  E("gemelo-sentado", "Elevación de gemelos sentado", "gemelo", [], "gemelo", "aislamiento", 2.5,
    ["Rebotar", "Recorrido corto"], ["gemelo-pie", "gemelo-prensa"]),
  E("gemelo-prensa", "Gemelos en prensa", "gemelo", [], "gemelo", "aislamiento", 5,
    ["Doblar las rodillas", "Rebotar"], ["gemelo-pie", "gemelo-sentado"]),

  // Abdomen
  E("crunch-polea", "Crunch en polea", "abdomen", [], "flexion-tronco", "aislamiento", 2.5,
    ["Tirar con los brazos", "Flexionar la cadera en vez del tronco"], ["elevacion-piernas"]),
  E("elevacion-piernas", "Elevación de piernas colgado", "abdomen", [], "flexion-tronco", "aislamiento", 2.5,
    ["Balanceo", "Subir solo las rodillas sin enrollar la pelvis"], ["crunch-polea"]),
];

export const ejercicioPorId = (id: string) => EJERCICIOS.find((e) => e.id === id);
