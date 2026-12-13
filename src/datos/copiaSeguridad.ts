import type { BaseDatos } from "./db";

const VERSION = 1;

/** Exporta todas las tablas a un objeto JSON. Las fotos se guardan como data URL. */
export async function exportar(base: BaseDatos) {
  const tablas: Record<string, unknown[]> = {};
  for (const t of base.tables) {
    const filas = await t.toArray();
    if (t.name === "fotos") {
      tablas[t.name] = await Promise.all(
        filas.map(async (f: { imagen: Blob }) => ({ ...f, imagen: await blobADataUrl(f.imagen) })),
      );
    } else {
      tablas[t.name] = filas;
    }
  }
  return { app: "cuaderno", version: VERSION, exportado: new Date().toISOString(), tablas };
}

/** Sustituye todos los datos por los de una copia. */
export async function importar(base: BaseDatos, copia: unknown) {
  const c = copia as { app?: string; version?: number; tablas?: Record<string, unknown[]> };
  if (c?.app !== "cuaderno" || typeof c.tablas !== "object") throw new Error("El archivo no es una copia de esta app.");
  if ((c.version ?? 0) > VERSION) throw new Error("La copia es de una versión más nueva de la app.");
  await base.transaction("rw", base.tables, async () => {
    for (const t of base.tables) {
      await t.clear();
      let filas = c.tablas![t.name] ?? [];
      if (t.name === "fotos") {
        filas = await Promise.all(
          (filas as { imagen: string }[]).map(async (f) => ({ ...f, imagen: await (await fetch(f.imagen)).blob() })),
        );
      }
      await t.bulkAdd(filas);
    }
  });
}

function blobADataUrl(b: Blob): Promise<string> {
  return new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => mal(r.error);
    r.readAsDataURL(b);
  });
}
