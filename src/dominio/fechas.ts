/** Fechas en Europe/Madrid, semana empezando en lunes. Claves de día "AAAA-MM-DD". */
export const ZONA = "Europe/Madrid";

const partes = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Clave del día en Madrid para un instante. */
export function claveDia(d: Date = new Date()): string {
  return partes.format(d); // en-CA da AAAA-MM-DD
}

/** Convierte "AAAA-MM-DD" en una fecha UTC a mediodía (estable para aritmética de días). */
export function desdeClave(clave: string): Date {
  const [a, m, d] = clave.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d, 12));
}

export function sumarDias(clave: string, n: number): string {
  const d = desdeClave(clave);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = lunes … 6 = domingo. */
export function diaSemana(clave: string): number {
  return (desdeClave(clave).getUTCDay() + 6) % 7;
}

/** Clave del lunes de la semana de ese día. */
export function inicioSemana(clave: string): string {
  return sumarDias(clave, -diaSemana(clave));
}

export function diasEntre(desde: string, hasta: string): number {
  return Math.round((desdeClave(hasta).getTime() - desdeClave(desde).getTime()) / 86_400_000);
}

export const NOMBRES_DIA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
