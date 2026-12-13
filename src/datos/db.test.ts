import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { BaseDatos } from "./db";
import { exportar, importar } from "./copiaSeguridad";
import { ultimaMarca } from "./entreno";

describe("base de datos", () => {
  it("se crea con la biblioteca y la rutina", async () => {
    const b = new BaseDatos("test-1");
    expect(await b.ejercicios.count()).toBeGreaterThan(40);
    expect(await b.diasRutina.count()).toBe(5);
  });

  it("la copia de seguridad ida y vuelta conserva los datos", async () => {
    const a = new BaseDatos("test-2");
    await a.pesos.add({ fecha: "2026-12-13", kg: 64.2 });
    const json = JSON.parse(JSON.stringify(await exportar(a)));
    const b = new BaseDatos("test-3");
    await importar(b, json);
    expect(await b.pesos.get("2026-12-13")).toEqual({ fecha: "2026-12-13", kg: 64.2 });
    expect(await b.ejercicios.count()).toBe(await a.ejercicios.count());
  });

  it("rechaza archivos que no son copias", async () => {
    await expect(importar(new BaseDatos("test-4"), { hola: 1 })).rejects.toThrow();
  });

  it("la última marca es la de la sesión anterior más reciente", async () => {
    const b = new BaseDatos("test-5");
    const s = (n: number, peso: number) => ({ sesionId: n, fecha: "2026-12-0" + n, ejercicioId: "press-banca", orden: 0, peso, reps: 8, rir: 2, calentamiento: false });
    await b.series.bulkAdd([s(1, 50), s(2, 55), s(3, 57.5)]);
    expect((await ultimaMarca(b, "press-banca", 3))[0].peso).toBe(55);
  });
});

describe("nutrición en la base de datos", () => {
  it("se crea con alimentos, plantillas, perfil y objetivo inicial", async () => {
    const b = new BaseDatos("test-n1");
    expect(await b.alimentos.count()).toBeGreaterThanOrEqual(75);
    expect(await b.plantillasComida.count()).toBeGreaterThan(5);
    const o = await b.objetivosNutricion.toArray();
    expect(o[0]).toMatchObject({ kcal: 3050, proteina: 135, origen: "calculado" });
  });
  it("registra una plantilla y suma el día", async () => {
    const { registrarPlantilla, registrosDelDia, totales } = await import("./nutricion");
    const b = new BaseDatos("test-n2");
    await registrarPlantilla(b, "2026-12-13", 0, "batido-denso");
    const t = totales(await registrosDelDia(b, "2026-12-13"));
    expect(t.kcal).toBeGreaterThan(700);
  });
});

describe("ajuste semanal en la base de datos", () => {
  it("crea una sugerencia tras 2 semanas lentas y al aceptarla sube las kcal", async () => {
    const { revisarAjuste, aceptarAjuste } = await import("./ajustes");
    const { objetivoVigente } = await import("./nutricion");
    const { sumarDias } = await import("@/dominio/fechas");
    const b = new BaseDatos("test-a1");
    const lunes = "2026-11-02";
    for (let d = 0; d < 21; d++) await b.pesos.add({ fecha: sumarDias(lunes, d), kg: 64 + d * 0.01 });
    await revisarAjuste(b, "2026-11-25");
    await revisarAjuste(b, "2026-11-25"); // no duplica
    const s = await b.sugerenciasAjuste.toArray();
    expect(s).toHaveLength(1);
    expect(s[0].deltaKcal).toBe(150);
    await aceptarAjuste(b, s[0].id!, "2026-11-25");
    const o = await objetivoVigente(b, "2026-11-25");
    expect(o?.kcal).toBe(3200);
    expect(o?.origen).toBe("ajuste");
  });
});
