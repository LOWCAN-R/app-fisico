"use client";

import { useState } from "react";
import { avisosRutina } from "@/dominio/avisosRutina";
import { descansoPorDefecto } from "@/dominio/progresion";
import { NOMBRES_DIA } from "@/dominio/fechas";
import { db } from "@/datos/db";
import type { DiaRutina } from "@/datos/tipos";
import { useConsulta } from "@/datos/useDb";
import { NOMBRE_MUSCULO } from "@/semillas/ejercicios";
import { fuente } from "@/semillas/fuentes";
import { RUTINA } from "@/semillas/rutina";
import { Boton } from "@/ui/Boton";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { Cita } from "@/ui/Cita";
import { Tarjeta } from "@/ui/Tarjeta";

const campo = "cifras min-h-11 w-14 rounded-[12px] border border-acero-sombra bg-black/30 text-center text-[18px] text-marfil";

export function Rutina() {
  const datos = useConsulta(async (b) => ({
    dias: await b.diasRutina.orderBy("dia").toArray(),
    ejercicios: await b.ejercicios.orderBy("principal").toArray(),
  }));
  const [añadiendo, setAñadiendo] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);

  if (!datos) return <Pagina>{null}</Pagina>;
  const porId = Object.fromEntries(datos.ejercicios.map((e) => [e.id, e]));
  const guardar = (d: DiaRutina) => db().diasRutina.put(d);

  const avisos = avisosRutina(
    datos.dias
      .filter((d) => !d.opcional)
      .flatMap((d) =>
        d.ejercicios
          .filter((p) => porId[p.ejercicioId])
          .map((p) => ({ ...porId[p.ejercicioId], series: p.series, dia: d.dia, repsMax: p.repsMax, rirObjetivo: p.rirObjetivo })),
      ),
    (m) => NOMBRE_MUSCULO[m],
  );

  return (
    <Pagina>
      <Cabecera antetitulo="Entreno" volver="/entreno/" titulo="Rutina" />

      {avisos.length > 0 && (
        <Tarjeta titulo="Notas">
          <ul className="space-y-2">
            {avisos.map((a) => (
              <li key={a.texto} className="flex items-start justify-between gap-2 text-[14px] text-acero-claro">
                <span>{a.texto}</span>
                <Cita fuente={fuente(a.fuente)} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-texto-2">Son solo notas: puedes dejar la rutina como quieras.</p>
        </Tarjeta>
      )}

      {datos.dias.map((d) => (
        <Tarjeta key={d.id}>
          <div className="flex flex-wrap items-center gap-3">
            <input
              aria-label="Nombre del día"
              value={d.nombre}
              onChange={(e) => guardar({ ...d, nombre: e.target.value })}
              className="min-h-11 flex-1 rounded-[12px] border border-transparent bg-transparent text-[20px] text-marfil focus:border-acero-sombra"
            />
            <select
              aria-label="Día de la semana"
              value={d.dia}
              onChange={(e) => guardar({ ...d, dia: Number(e.target.value) })}
              className="min-h-11 rounded-[12px] border border-acero-sombra bg-[#1a1816] px-2 text-[15px] text-acero-claro"
            >
              {NOMBRES_DIA.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <label className="mt-1 flex min-h-10 items-center gap-2 text-[14px] text-texto-2">
            <input
              type="checkbox"
              checked={d.opcional}
              onChange={(e) => guardar({ ...d, opcional: e.target.checked })}
              className="h-5 w-5 accent-[#C2183A]"
            />
            Opcional (no cuenta para las notas ni la semana)
          </label>

          <ol className="mt-3">
            {d.ejercicios.map((p, k) => {
              const cambiar = (cambio: Partial<typeof p>) =>
                guardar({ ...d, ejercicios: d.ejercicios.map((x, j) => (j === k ? { ...x, ...cambio } : x)) });
              const mover = (dir: -1 | 1) => {
                const l = [...d.ejercicios];
                const j = k + dir;
                if (j < 0 || j >= l.length) return;
                [l[k], l[j]] = [l[j], l[k]];
                guardar({ ...d, ejercicios: l });
              };
              const num = (v: string) => Math.max(0, Number(v) || 0);
              return (
                <li key={k} className="border-t border-acero-sombra/40 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[16px] text-marfil">{porId[p.ejercicioId]?.nombre ?? p.ejercicioId}</span>
                    <span className="flex shrink-0">
                      <button type="button" aria-label="Subir" onClick={() => mover(-1)} className="h-10 w-9 text-texto-2">↑</button>
                      <button type="button" aria-label="Bajar" onClick={() => mover(1)} className="h-10 w-9 text-texto-2">↓</button>
                      <button
                        type="button"
                        aria-label="Quitar"
                        onClick={() => guardar({ ...d, ejercicios: d.ejercicios.filter((_, j) => j !== k) })}
                        className="h-10 w-9 text-texto-2"
                      >
                        ×
                      </button>
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-end gap-2 text-[12px] text-texto-2">
                    <label className="flex flex-col gap-1">
                      <span className="versalitas">Series</span>
                      <input inputMode="numeric" className={campo} value={p.series} onChange={(e) => cambiar({ series: num(e.target.value) })} />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="versalitas">Reps</span>
                      <span className="flex items-center gap-1">
                        <input inputMode="numeric" className={campo} value={p.repsMin} onChange={(e) => cambiar({ repsMin: num(e.target.value) })} />
                        –
                        <input inputMode="numeric" className={campo} value={p.repsMax} onChange={(e) => cambiar({ repsMax: num(e.target.value) })} />
                      </span>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="versalitas">RIR</span>
                      <input inputMode="numeric" className={campo} value={p.rirObjetivo} onChange={(e) => cambiar({ rirObjetivo: num(e.target.value) })} />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="versalitas">Desc. (s)</span>
                      <input inputMode="numeric" className={`${campo} w-16`} value={p.descanso} onChange={(e) => cambiar({ descanso: num(e.target.value) })} />
                    </label>
                  </div>
                </li>
              );
            })}
          </ol>

          {añadiendo === d.id ? (
            <select
              autoFocus
              aria-label="Añadir ejercicio"
              defaultValue=""
              onChange={(e) => {
                const ej = porId[e.target.value];
                if (!ej) return;
                guardar({
                  ...d,
                  ejercicios: [
                    ...d.ejercicios,
                    {
                      ejercicioId: ej.id,
                      series: 3,
                      repsMin: ej.tipo === "compuesto" ? 6 : 10,
                      repsMax: ej.tipo === "compuesto" ? 10 : 15,
                      rirObjetivo: ej.tipo === "compuesto" ? 2 : 1,
                      descanso: descansoPorDefecto(ej.tipo),
                    },
                  ],
                });
                setAñadiendo(null);
              }}
              className="mt-3 min-h-11 w-full rounded-[12px] border border-acero-sombra bg-[#1a1816] px-2 text-[15px] text-acero-claro"
            >
              <option value="" disabled>
                Elige un ejercicio…
              </option>
              {datos.ejercicios.map((e) => (
                <option key={e.id} value={e.id}>
                  {NOMBRE_MUSCULO[e.principal]} · {e.nombre}
                </option>
              ))}
            </select>
          ) : (
            <Boton variante="contorno" className="mt-3 w-full" onClick={() => setAñadiendo(d.id)}>
              Añadir ejercicio
            </Boton>
          )}
        </Tarjeta>
      ))}

      <Tarjeta>
        {confirmar ? (
          <div className="flex flex-col gap-3">
            <p className="text-[14px] text-acero-claro">Se sustituirá tu rutina por la de por defecto. Tu historial de series no se toca.</p>
            <div className="flex gap-2">
              <Boton
                onClick={async () => {
                  await db().transaction("rw", db().diasRutina, async () => {
                    await db().diasRutina.clear();
                    await db().diasRutina.bulkAdd(RUTINA);
                  });
                  setConfirmar(false);
                }}
              >
                Restaurar
              </Boton>
              <Boton variante="contorno" onClick={() => setConfirmar(false)}>
                Cancelar
              </Boton>
            </div>
          </div>
        ) : (
          <Boton variante="contorno" className="w-full" onClick={() => setConfirmar(true)}>
            Restaurar rutina por defecto
          </Boton>
        )}
      </Tarjeta>
    </Pagina>
  );
}
