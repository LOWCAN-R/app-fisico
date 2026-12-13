"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sugerirProgresion } from "@/dominio/progresion";
import { leerCargas } from "@/asesor/aplicar";
import { db } from "@/datos/db";
import { sesionAbierta, terminarSesion, ultimaMarca } from "@/datos/entreno";
import type { Serie } from "@/datos/tipos";
import { useConsulta } from "@/datos/useDb";
import { Boton } from "@/ui/Boton";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { Cita } from "@/ui/Cita";
import { Cronometro } from "@/ui/Cronometro";
import { decimal } from "@/ui/formato";
import { SeriesIndices } from "@/ui/Indices";
import { Tarjeta } from "@/ui/Tarjeta";
import { fuente } from "@/semillas/fuentes";

const marca = (s: Pick<Serie, "peso" | "reps" | "rir">) =>
  `${decimal(s.peso).replace(",0", "")} kg × ${s.reps}${s.rir != null ? ` · RIR ${s.rir}` : ""}`;

export function Sesion() {
  const router = useRouter();
  const [indice, setIndice] = useState<number | null>(null);
  const [cambios, setCambios] = useState<Record<number, string>>({}); // sustituciones por alternativa
  const [verAlternativas, setVerAlternativas] = useState(false);
  const [arranque, setArranque] = useState(0);
  const [form, setForm] = useState({ peso: "", reps: "", rir: "2", calentamiento: false });

  const datos = useConsulta(async (b) => {
    const sesion = await sesionAbierta(b);
    if (!sesion?.id) return { sesion: null } as const;
    const dia = await b.diasRutina.get(sesion.diaRutinaId);
    const series = await b.series.where("sesionId").equals(sesion.id).toArray();
    const ejercicios = Object.fromEntries((await b.ejercicios.toArray()).map((e) => [e.id, e]));
    return { sesion, dia, series, ejercicios } as const;
  });

  const plan = datos && datos.sesion ? datos.dia?.ejercicios ?? [] : [];
  // Ejercicio actual: el primero al que le faltan series, salvo que el usuario haya elegido otro.
  const automatico =
    datos && datos.sesion
      ? Math.max(
          0,
          plan.findIndex(
            (p, i) =>
              datos.series.filter((s) => s.ejercicioId === (cambios[i] ?? p.ejercicioId) && !s.calentamiento).length < p.series,
          ),
        )
      : 0;
  const i = indice ?? automatico;
  const p = plan[i];
  const ejercicioId = p ? cambios[i] ?? p.ejercicioId : "";

  const previas = useConsulta(
    async (b) => (datos?.sesion?.id && ejercicioId ? ultimaMarca(b, ejercicioId, datos.sesion.id) : []),
    [ejercicioId, datos?.sesion?.id],
  );

  const ej = datos && datos.sesion ? datos.ejercicios[ejercicioId] : undefined;
  const hechas = datos && datos.sesion ? datos.series.filter((s) => s.ejercicioId === ejercicioId).sort((a, b) => a.orden - b.orden) : [];
  const trabajo = hechas.filter((s) => !s.calentamiento);
  const cargaAsesor = ejercicioId ? leerCargas()[ejercicioId] : undefined;
  const sugerencia = p && ej && previas ? sugerirProgresion(previas, { ...p, tipo: ej.tipo, salto: ej.salto }) : null;

  // Prellenar con la última serie de hoy, o con la sugerencia de la última sesión
  // (patrón de estado derivado: se recalcula cuando cambia el ejercicio o se guarda una serie).
  const claveForm = `${ejercicioId}|${trabajo.length}|${previas ? previas.length : "-"}`;
  const [ultimaClave, setUltimaClave] = useState("");
  if (p && claveForm !== ultimaClave) {
    setUltimaClave(claveForm);
    const ultima = trabajo[trabajo.length - 1];
    const pesoBase = ultima?.peso ?? cargaAsesor?.peso ?? (sugerencia && sugerencia.accion !== "sin-datos" ? sugerencia.pesoSugerido : undefined);
    setForm({
      peso: pesoBase != null ? String(pesoBase).replace(".", ",") : "",
      reps: ultima ? String(ultima.reps) : "",
      rir: String(p.rirObjetivo),
      calentamiento: false,
    });
  }

  const [ahora, setAhora] = useState(0);
  useEffect(() => {
    const tic = () => setAhora(Date.now());
    const t = setInterval(tic, 30_000);
    const t0 = setTimeout(tic, 0);
    return () => {
      clearInterval(t);
      clearTimeout(t0);
    };
  }, []);

  if (!datos) return <Pagina>{null}</Pagina>;
  if (!datos.sesion) {
    return (
      <Pagina>
        <Cabecera antetitulo="Entreno" volver="/entreno/" titulo="Sin sesión" />
        <Tarjeta>
          <p className="text-acero-claro">No hay ninguna sesión en curso.</p>
          <Boton className="mt-4" onClick={() => router.push("/entreno/")}>
            Ir a Entreno
          </Boton>
        </Tarjeta>
      </Pagina>
    );
  }
  const { sesion } = datos;

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const peso = Number(form.peso.replace(",", "."));
    const reps = Number(form.reps);
    if (!(peso >= 0) || !(reps > 0)) return;
    await db().series.add({
      sesionId: sesion.id!,
      fecha: sesion.fecha,
      ejercicioId,
      orden: hechas.length,
      peso,
      reps,
      rir: form.rir === "" ? null : Number(form.rir),
      calentamiento: form.calentamiento,
    });
    if (!form.calentamiento) setArranque((n) => n + 1);
  };

  const terminar = async () => {
    await terminarSesion(db(), sesion.id!);
    router.push("/entreno/");
  };

  const minutos = ahora ? Math.max(0, Math.round((ahora - sesion.inicio) / 60000)) : 0;

  return (
    <Pagina>
      <Cabecera
        antetitulo="Entreno"
        volver="/entreno/"
        titulo={sesion.nombre}
        extra={<span className="cifras text-[18px] text-acero-claro">{minutos} min</span>}
      />

      {/* Selector de ejercicio */}
      <nav aria-label="Ejercicios de la sesión" className="-mx-4 overflow-x-auto px-4">
        <ol className="flex gap-2">
          {plan.map((x, k) => {
            const id = cambios[k] ?? x.ejercicioId;
            const n = datos.series.filter((s) => s.ejercicioId === id && !s.calentamiento).length;
            const completo = n >= x.series;
            return (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => {
                    setIndice(k);
                    setVerAlternativas(false);
                  }}
                  aria-current={k === i ? "step" : undefined}
                  className={`flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-[13px] transition-colors ${
                    k === i ? "border-acero-claro text-marfil" : "border-acero-sombra/60 text-texto-2"
                  }`}
                >
                  <span className="cifras text-[16px]">{k + 1}</span>
                  {completo && <span className="baguette" style={{ height: 10, width: 4 }} aria-label="completado" />}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {p && ej && (
        <Tarjeta>
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link href={`/entreno/ejercicios/?id=${ej.id}`} className="text-[21px] font-normal text-marfil">
                {ej.nombre}
              </Link>
              <p className="cifras mt-1 text-[17px] text-acero-claro">
                {p.series} × {p.repsMin}-{p.repsMax} · RIR {p.rirObjetivo}
              </p>
            </div>
            <SeriesIndices total={p.series} hechas={Math.min(trabajo.length, p.series - 1)} />
          </div>

          <div className="mt-4 space-y-1 text-[14px] text-texto-2">
            <p>
              Última vez:{" "}
              <span className="cifras text-[16px] text-acero-claro">
                {previas && previas.length ? previas.filter((s) => !s.calentamiento).map(marca).join(" / ") : "sin registros"}
              </span>
            </p>
            {cargaAsesor && (
              <p className="text-rubi-texto">
                Asesor: {String(cargaAsesor.peso).replace(".", ",")} kg × {cargaAsesor.repsMin}-{cargaAsesor.repsMax}
                {cargaAsesor.nota ? ` · ${cargaAsesor.nota}` : ""}
              </p>
            )}
            {sugerencia && sugerencia.accion !== "sin-datos" && (
              <p className={sugerencia.accion === "subir" ? "text-marfil" : ""}>
                {sugerencia.accion === "subir" && <span className="baguette mr-2 align-middle" style={{ height: 12, width: 4 }} />}
                {sugerencia.motivo}
              </p>
            )}
          </div>

          {ej.errores.length > 0 && (
            <details className="mt-4 text-[14px] text-acero-claro">
              <summary className="versalitas min-h-8 cursor-pointer text-[13px] text-texto-2">Errores comunes</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {ej.errores.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </details>
          )}

          {/* Series de hoy */}
          {hechas.length > 0 && (
            <ol className="mt-4 border-t border-acero-sombra/40 pt-3">
              {hechas.map((s, k) => (
                <li key={s.id} className="flex min-h-10 items-center justify-between">
                  <span className="cifras text-[18px] text-marfil">
                    <span className="mr-3 text-texto-2">{s.calentamiento ? "C" : hechas.slice(0, k + 1).filter((x) => !x.calentamiento).length}</span>
                    {marca(s)}
                  </span>
                  <button
                    type="button"
                    onClick={() => db().series.delete(s.id!)}
                    className="min-h-10 px-2 text-[13px] text-texto-2"
                    aria-label="Borrar serie"
                  >
                    Borrar
                  </button>
                </li>
              ))}
            </ol>
          )}

          {/* Registro */}
          <form onSubmit={guardar} className="mt-4 grid grid-cols-3 gap-3">
            {(
              [
                ["peso", "Peso (kg)", "decimal"],
                ["reps", "Reps", "numeric"],
                ["rir", "RIR", "numeric"],
              ] as const
            ).map(([k, etiqueta, modo]) => (
              <label key={k} className="flex flex-col gap-1">
                <span className="versalitas text-[12px] text-texto-2">{etiqueta}</span>
                <input
                  inputMode={modo}
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="cifras min-h-12 rounded-[14px] border border-acero-sombra bg-black/30 px-3 text-center text-[24px] text-marfil"
                />
              </label>
            ))}
            <label className="col-span-3 flex min-h-10 items-center gap-3 text-[14px] text-acero-claro">
              <input
                type="checkbox"
                checked={form.calentamiento}
                onChange={(e) => setForm({ ...form, calentamiento: e.target.checked })}
                className="h-5 w-5 accent-[#C2183A]"
              />
              Serie de calentamiento
            </label>
            <Boton type="submit" className="col-span-2">
              Guardar serie
            </Boton>
            <Boton type="button" variante="contorno" onClick={() => setVerAlternativas((v) => !v)}>
              Cambiar
            </Boton>
          </form>

          {verAlternativas && (
            <div className="mt-4 border-t border-acero-sombra/40 pt-3">
              <p className="mb-2 text-[14px] text-texto-2">¿Máquina ocupada? Mismo patrón de movimiento:</p>
              <ul>
                {[p.ejercicioId, ...(datos.ejercicios[p.ejercicioId]?.alternativas ?? [])]
                  .filter((a) => a !== ejercicioId)
                  .map((a) => (
                    <li key={a}>
                      <button
                        type="button"
                        className="flex min-h-11 w-full items-center justify-between text-left text-acero-claro"
                        onClick={() => {
                          setCambios({ ...cambios, [i]: a });
                          setVerAlternativas(false);
                        }}
                      >
                        {datos.ejercicios[a]?.nombre ?? a}
                        <span className="text-texto-2">›</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </Tarjeta>
      )}

      <Tarjeta
        titulo="Descanso"
        extra={
          <span className="flex items-center gap-1 text-[13px] text-texto-2">
            {p && p.descanso >= 120 ? "2-3 min en compuestos" : "1-2 min en aislamiento"}
          </span>
        }
      >
        <Cronometro segundos={p?.descanso ?? 120} arranque={arranque} />
      </Tarjeta>

      <Tarjeta>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[14px] text-texto-2">
            Series a 0-3 repeticiones en reserva; no hace falta llegar al fallo.
          </p>
          <Cita fuente={fuente("refalo2023")} />
        </div>
        <Boton variante="contorno" className="mt-4 w-full" onClick={terminar}>
          Terminar sesión
        </Boton>
      </Tarjeta>
    </Pagina>
  );
}
