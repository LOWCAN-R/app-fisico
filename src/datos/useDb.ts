"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db, type BaseDatos } from "./db";

/** Consulta reactiva: se vuelve a ejecutar cuando cambian los datos. */
export function useConsulta<T>(fn: (b: BaseDatos) => Promise<T> | T, deps: unknown[] = []): T | undefined {
  return useLiveQuery(() => (typeof window === "undefined" ? undefined : fn(db())), deps);
}
