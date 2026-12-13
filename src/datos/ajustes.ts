import { sugerirAjuste } from "@/dominio/ajusteSemanal";
import { claveDia, inicioSemana } from "@/dominio/fechas";
import type { BaseDatos } from "./db";
import { objetivoVigente } from "./nutricion";

/**
 * Revisa las semanas ya terminadas y, si toca, crea una sugerencia pendiente.
 * Solo una sugerencia por semana.
 */
export async function revisarAjuste(base: BaseDatos, hoy = claveDia()) {
  const lunes = inicioSemana(hoy);
  const pesos = (await base.pesos.toArray()).filter((p) => p.fecha < lunes);
  const a = sugerirAjuste(pesos);
  if (!a) return;
  const ya = await base.sugerenciasAjuste.where("semana").equals(a.semana).count();
  if (ya === 0) await base.sugerenciasAjuste.add({ ...a, estado: "pendiente" });
}

/** Aplica la sugerencia: nuevo objetivo desde hoy; el cambio de kcal va a carbohidratos. */
export async function aceptarAjuste(base: BaseDatos, id: number, hoy = claveDia()) {
  const s = await base.sugerenciasAjuste.get(id);
  const o = await objetivoVigente(base, hoy);
  if (!s || !o) return;
  await base.transaction("rw", base.sugerenciasAjuste, base.objetivosNutricion, async () => {
    await base.sugerenciasAjuste.update(id, { estado: "aceptada" });
    await base.objetivosNutricion.add({
      desde: hoy,
      origen: "ajuste",
      kcal: o.kcal + s.deltaKcal,
      proteina: o.proteina,
      grasa: o.grasa,
      carbohidratos: Math.max(0, o.carbohidratos + Math.round(s.deltaKcal / 4)),
    });
  });
}
