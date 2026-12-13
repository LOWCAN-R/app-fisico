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
