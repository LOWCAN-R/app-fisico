import { claveDia, NOMBRES_DIA, sumarDias } from "@/dominio/fechas";
import { sumar } from "@/dominio/macros";
import type { BaseDatos } from "@/datos/db";
import { objetivoVigente } from "@/datos/nutricion";
import { leerCargas } from "./aplicar";

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Foto de tus datos para el asesor. Se copia al portapapeles y se pega en el chat
 * de Claude; no sale de tus dispositivos por ningún otro camino.
 */
export async function contextoAsesor(b: BaseDatos, hoy = claveDia()) {
  const perfil = await b.perfil.get("yo");
  const objetivo = await objetivoVigente(b, hoy);
  const desde14 = sumarDias(hoy, -13);
  const registros = await b.registrosComida.where("fecha").between(desde14, hoy, true, true).toArray();
  const pesos = (await b.pesos.orderBy("fecha").reverse().limit(28).toArray()).reverse();
  const dias = (await b.diasRutina.toArray()).sort((a, c) => a.dia - c.dia);
  const ejercicios = Object.fromEntries((await b.ejercicios.toArray()).map((e) => [e.id, e]));
  const desde21 = sumarDias(hoy, -20);
  const sesiones = await b.sesiones.where("fecha").between(desde21, hoy, true, true).toArray();
  const series = await b.series.where("fecha").between(desde21, hoy, true, true).toArray();
  const alimentos = await b.alimentos.toArray();
  const supl = await b.suplementos.get(hoy);

  const hoyRegs = registros.filter((r) => r.fecha === hoy);
  const porDia: Record<string, typeof registros> = {};
  for (const r of registros) (porDia[r.fecha] ??= []).push(r);
  const media7 = pesos.slice(-7).reduce((s, p) => s + p.kg, 0) / Math.max(pesos.slice(-7).length, 1);

  return {
    tipo: "cuaderno-datos",
    version: 1,
    generado: new Date().toISOString(),
    fecha: hoy,
    diaSemana: NOMBRES_DIA[(new Date(hoy + "T12:00:00Z").getUTCDay() + 6) % 7],
    perfil: perfil && {
      sexo: perfil.sexo,
      nacimiento: perfil.fechaNacimiento,
      alturaCm: perfil.alturaCm,
      pesoObjetivo: `${perfil.pesoObjetivoMin}-${perfil.pesoObjetivoMax} kg`,
      ritmoSemanalPct: perfil.ritmoSemanalPct,
      horasComidas: perfil.horasComidas,
      horaEntreno: perfil.horaEntreno,
      creatina: perfil.creatina,
    },
    objetivoDiario: objetivo && { kcal: objetivo.kcal, proteina: objetivo.proteina, grasa: objetivo.grasa, carbohidratos: objetivo.carbohidratos, desde: objetivo.desde },
    hoy: {
      total: Object.fromEntries(Object.entries(sumar(hoyRegs)).map(([k, v]) => [k, Math.round(v)])),
      comidas: (perfil?.horasComidas ?? []).map((h, i) => ({
        comida: i,
        hora: h,
        alimentos: hoyRegs.filter((r) => r.comida === i).map((r) => `${r.nombre} ${Math.round(r.gramos)} g`),
        kcal: Math.round(sumar(hoyRegs.filter((r) => r.comida === i)).kcal),
        proteina: Math.round(sumar(hoyRegs.filter((r) => r.comida === i)).proteina),
      })),
      creatinaTomada: !!supl?.creatina,
    },
    ultimos14Dias: Object.entries(porDia)
      .sort()
      .map(([f, rs]) => {
        const t = sumar(rs);
        return { fecha: f, kcal: Math.round(t.kcal), proteina: Math.round(t.proteina) };
      }),
    peso: { registros: pesos.map((p) => [p.fecha, p.kg]), media7: pesos.length ? r1(media7) : null },
    rutina: dias.map((d) => ({
      dia: NOMBRES_DIA[d.dia],
      nombre: d.nombre,
      opcional: d.opcional,
      ejercicios: d.ejercicios.map((e) => `${e.ejercicioId} (${ejercicios[e.ejercicioId]?.nombre ?? e.ejercicioId}): ${e.series}×${e.repsMin}-${e.repsMax} RIR ${e.rirObjetivo}`),
    })),
    entrenos21Dias: sesiones
      .sort((a, c) => a.fecha.localeCompare(c.fecha))
      .map((s) => {
        const del = series.filter((x) => x.sesionId === s.id && !x.calentamiento).sort((a, c) => a.orden - c.orden);
        const porEj: Record<string, string[]> = {};
        for (const x of del) (porEj[x.ejercicioId] ??= []).push(`${x.peso}×${x.reps}${x.rir != null ? `@${x.rir}` : ""}`);
        return { fecha: s.fecha, sesion: s.nombre, terminada: !!s.fin, series: Object.entries(porEj).map(([id, v]) => `${id}: ${v.join(", ")}`) };
      }),
    cargasPropuestas: leerCargas(),
    alimentosDisponibles: alimentos.map((a) => [a.id, a.nombre, a.kcal, a.proteina, a.grasa, a.carbohidratos]),
  };
}

export type ContextoAsesor = Awaited<ReturnType<typeof contextoAsesor>>;
