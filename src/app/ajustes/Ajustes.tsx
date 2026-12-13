"use client";

import { useState } from "react";
import { claveDia } from "@/dominio/fechas";
import { exportar, importar } from "@/datos/copiaSeguridad";
import { db } from "@/datos/db";
import { objetivoDesdePerfil } from "@/datos/perfil";
import type { Perfil } from "@/datos/tipos";
import { useConsulta } from "@/datos/useDb";
import { Boton } from "@/ui/Boton";
import { Cabecera, Fila, Pagina } from "@/ui/Cabecera";
import { Tarjeta } from "@/ui/Tarjeta";

const campo = "min-h-12 w-full rounded-[14px] border border-acero-sombra bg-black/30 px-3 text-[17px] text-marfil";

export function Ajustes() {
  const perfil = useConsulta((b) => b.perfil.get("yo"));
  const [borrador, setBorrador] = useState<Perfil | null>(null);
  const [mensaje, setMensaje] = useState("");
  if (!perfil) return <Pagina>{null}</Pagina>;
  const p = borrador ?? perfil;
  const set = (c: Partial<Perfil>) => setBorrador({ ...p, ...c });
  const num = (s: string) => Number(s.replace(",", ".")) || 0;

  const guardar = async (recalcular: boolean) => {
    await db().perfil.put(p);
    if (recalcular) {
      const peso = (await db().pesos.orderBy("fecha").last())?.kg ?? p.pesoInicialKg;
      await db().objetivosNutricion.add(objetivoDesdePerfil(p, peso, claveDia(), "calculado"));
    }
    setBorrador(null);
    setMensaje(recalcular ? "Guardado y objetivos recalculados." : "Guardado.");
  };

  const descargar = async () => {
    const json = JSON.stringify(await exportar(db()));
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `cuaderno-${claveDia()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const n = (k: keyof Perfil, etiqueta: string) => (
    <label key={k} className="flex flex-col gap-1">
      <span className="versalitas text-[12px] text-texto-2">{etiqueta}</span>
      <input
        inputMode="decimal"
        defaultValue={String(p[k]).replace(".", ",")}
        onBlur={(e) => set({ [k]: num(e.target.value) } as Partial<Perfil>)}
        className={`${campo} cifras text-center text-[20px]`}
      />
    </label>
  );

  return (
    <Pagina>
      <Cabecera antetitulo="Inicio" volver="/" titulo="Ajustes" />

      <Tarjeta titulo="Tus datos">
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2 flex flex-col gap-1">
            <span className="versalitas text-[12px] text-texto-2">Fecha de nacimiento</span>
            <input type="date" value={p.fechaNacimiento} onChange={(e) => set({ fechaNacimiento: e.target.value })} className={campo} />
          </label>
          <label className="flex flex-col gap-1">
            <span className="versalitas text-[12px] text-texto-2">Sexo</span>
            <select value={p.sexo} onChange={(e) => set({ sexo: e.target.value as Perfil["sexo"] })} className={`${campo} bg-[#1a1816]`}>
              <option value="hombre">Hombre</option>
              <option value="mujer">Mujer</option>
            </select>
          </label>
          {n("alturaCm", "Altura (cm)")}
          {n("pesoInicialKg", "Peso inicial (kg)")}
          {n("factorActividad", "Factor actividad")}
          {n("pesoObjetivoMin", "Objetivo mín. (kg)")}
          {n("pesoObjetivoMax", "Objetivo máx. (kg)")}
          {n("ritmoSemanalPct", "Ritmo (% / semana)")}
          {n("superavit", "Superávit (kcal)")}
          {n("proteinaGkg", "Proteína (g/kg)")}
          {n("grasaPct", "Grasa (% kcal)")}
        </div>
        <p className="mt-3 text-[13px] text-texto-2">
          Factor de actividad orientativo: 1,375 poco activo, 1,55 entrenas 3-5 días, 1,725 muy activo.
        </p>
      </Tarjeta>

      <Tarjeta titulo="Horarios">
        <div className="grid grid-cols-2 gap-3">
          {p.horasComidas.map((h, i) => (
            <label key={i} className="flex flex-col gap-1">
              <span className="versalitas text-[12px] text-texto-2">Comida {i + 1}</span>
              <input
                type="time"
                value={h}
                onChange={(e) => set({ horasComidas: p.horasComidas.map((x, j) => (j === i ? e.target.value : x)) })}
                className={campo}
              />
            </label>
          ))}
          <label className="flex flex-col gap-1">
            <span className="versalitas text-[12px] text-texto-2">Entreno</span>
            <input type="time" value={p.horaEntreno} onChange={(e) => set({ horaEntreno: e.target.value })} className={campo} />
          </label>
          <label className="flex min-h-12 items-center gap-3 self-end text-acero-claro">
            <input type="checkbox" checked={p.creatina} onChange={(e) => set({ creatina: e.target.checked })} className="h-5 w-5 accent-[#C2183A]" />
            Tomo creatina
          </label>
        </div>
      </Tarjeta>

      <div className="flex flex-col gap-2">
        <Boton onClick={() => guardar(true)}>Guardar y recalcular objetivos</Boton>
        <Boton variante="contorno" onClick={() => guardar(false)}>
          Guardar sin recalcular
        </Boton>
        {mensaje && (
          <p role="status" className="text-center text-[14px] text-acero-claro">
            {mensaje}
          </p>
        )}
      </div>

      <Tarjeta titulo="Copia de seguridad">
        <p className="text-[14px] text-texto-2">Tus datos solo están en este móvil. Descarga una copia de vez en cuando.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Boton onClick={descargar}>Exportar</Boton>
          <label className="contorno versalitas flex min-h-11 cursor-pointer items-center rounded-full px-6 text-[15px]">
            Importar
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  await importar(db(), JSON.parse(await f.text()));
                  setMensaje("Copia importada.");
                } catch (err) {
                  setMensaje(err instanceof Error ? err.message : "No se ha podido importar.");
                }
              }}
            />
          </label>
        </div>
        <p className="mt-2 text-[13px] text-texto-2">Importar sustituye todos los datos actuales por los de la copia.</p>
      </Tarjeta>

      <Tarjeta>
        <Fila href="/progreso/fuentes/">
          <span className="text-marfil">Fuentes</span>
          <span className="text-[14px] text-texto-2">Todas las citas ›</span>
        </Fila>
        <Fila href="/muestra/">
          <span className="text-marfil">Sistema de diseño</span>
          <span className="text-[14px] text-texto-2">Muestra ›</span>
        </Fila>
      </Tarjeta>

      <Tarjeta titulo="Aviso">
        <p className="text-[14px] leading-relaxed text-acero-claro">
          Esta app es una herramienta personal de seguimiento. No sustituye el consejo de un médico ni de un dietista-nutricionista. Si
          tienes dudas sobre tu salud, tu alimentación o un suplemento, consulta con un profesional.
        </p>
      </Tarjeta>
    </Pagina>
  );
}
