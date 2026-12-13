"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { mediasSemanales, serieMediaMovil } from "@/dominio/ajusteSemanal";
import { claveDia, inicioSemana, sumarDias } from "@/dominio/fechas";
import { cumplimiento, lineaObjetivo, records } from "@/dominio/resumen";
import { revisarAjuste } from "@/datos/ajustes";
import { db } from "@/datos/db";
import { objetivoVigente, totalesPorDia } from "@/datos/nutricion";
import type { Medidas } from "@/datos/tipos";
import { useConsulta } from "@/datos/useDb";
import { fuente } from "@/semillas/fuentes";
import { Boton } from "@/ui/Boton";
import { Cabecera, Fila, Pagina } from "@/ui/Cabecera";
import { Cita } from "@/ui/Cita";
import { Grafica } from "@/ui/Grafica";
import { decimal } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";
import { VentanaFecha } from "@/ui/VentanaFecha";

const campo = "min-h-12 w-full rounded-[14px] border border-acero-sombra bg-black/30 px-3 text-center text-[20px] text-marfil cifras";
const dm = (f: string) => `${Number(f.slice(8))}/${Number(f.slice(5, 7))}`;

export function Progreso() {
  const hoy = claveDia();
  const [semana, setSemana] = useState(sumarDias(inicioSemana(hoy), -7)); // última semana terminada
  useEffect(() => {
    revisarAjuste(db(), hoy);
  }, [hoy]);

  const datos = useConsulta(
    async (b) => {
      const perfil = await b.perfil.get("yo");
      const pesos = await b.pesos.orderBy("fecha").toArray();
      const medidas = await b.medidas.orderBy("fecha").toArray();
      const fin = sumarDias(semana, 6);
      const totales = await totalesPorDia(b, semana, fin);
      const dias = await Promise.all(
        Array.from({ length: 7 }, async (_, i) => {
          const f = sumarDias(semana, i);
          const o = await objetivoVigente(b, f);
          return { fecha: f, total: totales.get(f) ?? { kcal: 0, proteina: 0, grasa: 0, carbohidratos: 0 }, objetivo: o ?? { kcal: 0, proteina: 0 } };
        }),
      );
      const sesiones = (await b.sesiones.where("fecha").between(semana, fin, true, true).toArray()).filter((s) => s.fin);
      const plan = (await b.diasRutina.toArray()).filter((d) => !d.opcional).length;
      const seriesSemana = await b.series.where("fecha").between(semana, fin, true, true).toArray();
      const seriesAntes = await b.series.where("fecha").below(semana).toArray();
      const ejercicios = Object.fromEntries((await b.ejercicios.toArray()).map((e) => [e.id, e.nombre]));
      const sugerencia = await b.sugerenciasAjuste.where("semana").equals(semana).first();
      return { perfil, pesos, medidas, dias, sesiones, plan, seriesSemana, seriesAntes, ejercicios, sugerencia };
    },
    [semana],
  );

  const [pesoHoy, setPesoHoy] = useState("");
  const [nuevaMedida, setNuevaMedida] = useState<Partial<Record<keyof Medidas, string>> | null>(null);

  const grafica = useMemo(() => {
    if (!datos?.perfil || datos.pesos.length === 0) return null;
    const media = serieMediaMovil(datos.pesos);
    const puntos = media.length ? media : datos.pesos.map((p) => ({ x: p.fecha, y: p.kg }));
    const ref = lineaObjetivo(datos.pesos[0], puntos.map((p) => p.x), datos.perfil.ritmoSemanalPct);
    return { puntos, ref };
  }, [datos]);

  if (!datos?.perfil) return <Pagina>{null}</Pagina>;
  const { perfil, pesos, medidas, dias, sesiones, plan, seriesSemana, seriesAntes, ejercicios, sugerencia } = datos;
  const ultimo = pesos[pesos.length - 1];
  const medias = mediasSemanales(pesos);
  const mSemana = medias.find((m) => m.semana === semana);
  const mAnterior = medias.find((m) => m.semana === sumarDias(semana, -7));
  const cumple = cumplimiento(dias);
  const recs = records(seriesSemana, seriesAntes);
  const ultimaMedida = medidas[medidas.length - 1];

  return (
    <Pagina>
      <Cabecera titulo="Progreso" antetitulo={`Objetivo ${perfil.pesoObjetivoMin}-${perfil.pesoObjetivoMax} kg`} extra={ultimo && <VentanaFecha valor={ultimo.kg} etiqueta="Último" />} />

      <Tarjeta titulo="Peso" extra={<Cita fuente={fuente("iraki2019")} />}>
        {grafica ? (
          <Grafica puntos={grafica.puntos} referencia={grafica.ref} unidad="kg" etiqueta="Media de 7 días del peso" />
        ) : (
          <p className="py-4 text-center text-[14px] text-texto-2">Apunta tu peso cada mañana para ver la gráfica.</p>
        )}
        <p className="mt-2 text-[13px] text-texto-2">
          Línea continua: media de 7 días. Discontinua: subida objetivo del {decimal(perfil.ritmoSemanalPct)} % semanal.
        </p>
        <form
          className="mt-4 flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const kg = Number(pesoHoy.replace(",", "."));
            if (kg > 30 && kg < 250) {
              await db().pesos.put({ fecha: hoy, kg });
              setPesoHoy("");
            }
          }}
        >
          <input
            inputMode="decimal"
            aria-label="Peso de hoy en kg"
            placeholder="Peso de hoy"
            value={pesoHoy}
            onChange={(e) => setPesoHoy(e.target.value)}
            className={`${campo} flex-1 placeholder:text-texto-2`}
          />
          <Boton type="submit" className="shrink-0 !px-5">Guardar</Boton>
        </form>
        {pesos.length > 0 && (
          <details className="mt-3 text-[14px] text-acero-claro">
            <summary className="versalitas min-h-8 cursor-pointer text-[12px] text-texto-2">Registros</summary>
            <ul className="mt-2 max-h-64 overflow-y-auto">
              {[...pesos].reverse().map((p) => (
                <li key={p.fecha} className="flex min-h-10 items-center justify-between border-b border-acero-sombra/30">
                  <span className="cifras text-[16px]">
                    {dm(p.fecha)} · {decimal(p.kg)} kg
                  </span>
                  <button type="button" onClick={() => db().pesos.delete(p.fecha)} className="min-h-10 px-2 text-[13px] text-texto-2">
                    Borrar
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Tarjeta>

      <Tarjeta
        titulo="Resumen semanal"
        extra={
          <span className="flex items-center">
            <button type="button" aria-label="Semana anterior" onClick={() => setSemana(sumarDias(semana, -7))} className="h-11 w-9 text-[18px] text-acero-claro">‹</button>
            <span className="cifras text-[16px] text-acero-claro">
              {dm(semana)}-{dm(sumarDias(semana, 6))}
            </span>
            <button
              type="button"
              aria-label="Semana siguiente"
              disabled={semana >= inicioSemana(hoy)}
              onClick={() => setSemana(sumarDias(semana, 7))}
              className="h-11 w-9 text-[18px] text-acero-claro disabled:opacity-30"
            >
              ›
            </button>
          </span>
        }
      >
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
          <div>
            <dt className="versalitas text-[11px] text-texto-2">Peso medio</dt>
            <dd className="cifras text-[26px] text-marfil">{mSemana ? `${decimal(mSemana.media)} kg` : "—"}</dd>
          </div>
          <div>
            <dt className="versalitas text-[11px] text-texto-2">Cambio</dt>
            <dd className="cifras text-[26px] text-marfil">
              {mSemana && mAnterior ? `${mSemana.media >= mAnterior.media ? "+" : "−"}${decimal(Math.abs(mSemana.media - mAnterior.media))} kg` : "—"}
            </dd>
          </div>
          <div>
            <dt className="versalitas text-[11px] text-texto-2">Días en kcal</dt>
            <dd className="cifras text-[26px] text-marfil">
              {cumple.kcal} <span className="text-[16px] text-texto-2">/ {cumple.registrados}</span>
            </dd>
          </div>
          <div>
            <dt className="versalitas text-[11px] text-texto-2">Días en proteína</dt>
            <dd className="cifras text-[26px] text-marfil">
              {cumple.proteina} <span className="text-[16px] text-texto-2">/ {cumple.registrados}</span>
            </dd>
          </div>
          <div>
            <dt className="versalitas text-[11px] text-texto-2">Sesiones</dt>
            <dd className="cifras text-[26px] text-marfil">
              {sesiones.length} <span className="text-[16px] text-texto-2">/ {plan}</span>
            </dd>
          </div>
          <div>
            <dt className="versalitas text-[11px] text-texto-2">Récords</dt>
            <dd className="cifras text-[26px] text-marfil">{recs.length}</dd>
          </div>
        </dl>
        {recs.length > 0 && (
          <ul className="mt-3 space-y-1 text-[14px] text-acero-claro">
            {recs.map((r) => (
              <li key={r.ejercicioId} className="flex items-center gap-2">
                <span className="baguette" style={{ height: 10, width: 4 }} />
                {ejercicios[r.ejercicioId]}: <span className="cifras text-[16px]">{decimal(r.e1rm)} kg e1RM</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[13px] text-texto-2">Un día cuenta si las kcal quedan a ±10 % del objetivo y la proteína llega al 95 %.</p>
        {sugerencia && (
          <Link href="/nutricion/objetivos/" className="mt-4 flex min-h-11 items-center justify-between border-t border-acero-sombra/40 pt-3 text-[14px] text-acero-claro">
            <span>
              Ajuste sugerido: {sugerencia.deltaKcal > 0 ? "+" : "−"}
              {Math.abs(sugerencia.deltaKcal)} kcal ({sugerencia.estado})
            </span>
            ›
          </Link>
        )}
      </Tarjeta>

      <Tarjeta titulo="Medidas" extra={ultimaMedida && <span className="text-[13px] text-texto-2">Última: {dm(ultimaMedida.fecha)}</span>}>
        {nuevaMedida ? (
          <form
            className="grid grid-cols-2 gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const n = (s?: string) => (s ? Number(s.replace(",", ".")) || undefined : undefined);
              await db().medidas.put({
                fecha: hoy,
                brazo: n(nuevaMedida.brazo),
                pecho: n(nuevaMedida.pecho),
                cintura: n(nuevaMedida.cintura),
                muslo: n(nuevaMedida.muslo),
              });
              setNuevaMedida(null);
            }}
          >
            {(["brazo", "pecho", "cintura", "muslo"] as const).map((k) => (
              <label key={k} className="flex flex-col gap-1">
                <span className="versalitas text-[12px] text-texto-2">{k[0].toUpperCase() + k.slice(1)} (cm)</span>
                <input inputMode="decimal" className={campo} value={nuevaMedida[k] ?? ""} onChange={(e) => setNuevaMedida({ ...nuevaMedida, [k]: e.target.value })} />
              </label>
            ))}
            <Boton type="submit">Guardar</Boton>
            <Boton type="button" variante="contorno" onClick={() => setNuevaMedida(null)}>
              Cancelar
            </Boton>
          </form>
        ) : (
          <>
            {medidas.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="versalitas text-[11px] text-texto-2">
                      <th className="py-1 font-normal">Fecha</th>
                      <th className="font-normal">Brazo</th>
                      <th className="font-normal">Pecho</th>
                      <th className="font-normal">Cintura</th>
                      <th className="font-normal">Muslo</th>
                    </tr>
                  </thead>
                  <tbody className="cifras text-[16px] text-acero-claro">
                    {[...medidas].reverse().slice(0, 6).map((m) => (
                      <tr key={m.fecha} className="border-t border-acero-sombra/30">
                        <td className="py-1.5">{dm(m.fecha)}</td>
                        <td>{m.brazo ? decimal(m.brazo) : "—"}</td>
                        <td>{m.pecho ? decimal(m.pecho) : "—"}</td>
                        <td>{m.cintura ? decimal(m.cintura) : "—"}</td>
                        <td>{m.muslo ? decimal(m.muslo) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-[14px] text-texto-2">Opcional: mide cada 2-4 semanas, por la mañana y siempre en el mismo sitio.</p>
            )}
            <Boton variante="contorno" className="mt-3 w-full" onClick={() => setNuevaMedida({})}>
              Añadir medidas
            </Boton>
          </>
        )}
      </Tarjeta>

      <Fotos />

      <Tarjeta>
        <Fila href="/progreso/fuentes/">
          <span className="text-marfil">Fuentes</span>
          <span className="text-[14px] text-texto-2">Todas las citas de la app ›</span>
        </Fila>
      </Tarjeta>
    </Pagina>
  );
}

function Fotos() {
  const fotos = useConsulta((b) => b.fotos.orderBy("fecha").reverse().toArray());
  const [angulo, setAngulo] = useState<"frente" | "perfil" | "espalda">("frente");
  const urls = useMemo(() => (fotos ?? []).map((f) => ({ id: f.id!, fecha: f.fecha, angulo: f.angulo, url: URL.createObjectURL(f.imagen) })), [fotos]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u.url)), [urls]);

  return (
    <Tarjeta titulo="Fotos" extra={<span className="text-[13px] text-texto-2">Solo en este móvil</span>}>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={angulo}
          onChange={(e) => setAngulo(e.target.value as typeof angulo)}
          aria-label="Ángulo"
          className="min-h-11 rounded-[12px] border border-acero-sombra bg-[#1a1816] px-2 text-[15px] text-acero-claro"
        >
          <option value="frente">Frente</option>
          <option value="perfil">Perfil</option>
          <option value="espalda">Espalda</option>
        </select>
        <label className="acero versalitas flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full text-[15px]">
          Añadir foto
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              await db().fotos.add({ fecha: claveDia(), angulo, imagen: await reducir(f) });
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {urls.length > 0 && (
        <ul className="mt-4 grid grid-cols-3 gap-2">
          {urls.map((u) => (
            <li key={u.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.url} alt={`${u.angulo}, ${dm(u.fecha)}`} className="aspect-[3/4] w-full rounded-[12px] border border-acero-sombra object-cover" />
              <span className="cifras absolute bottom-1 left-1 rounded bg-black/70 px-1.5 text-[13px] text-marfil">{dm(u.fecha)}</span>
              <button
                type="button"
                onClick={() => db().fotos.delete(u.id)}
                aria-label="Borrar foto"
                className="absolute right-0 top-0 h-9 w-9 text-[18px] text-marfil"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}

/** Reduce la foto a 1280 px de lado mayor para no llenar el móvil. */
async function reducir(f: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob>((ok) => c.toBlob((b) => ok(b ?? f), "image/jpeg", 0.85));
  } catch {
    return f;
  }
}
