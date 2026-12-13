"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { claveDia } from "@/dominio/fechas";
import { porGramos, sumar } from "@/dominio/macros";
import { db } from "@/datos/db";
import { objetivoVigente, registrar, registrarPlantilla } from "@/datos/nutricion";
import type { Alimento } from "@/datos/tipos";
import { useConsulta } from "@/datos/useDb";
import { Boton } from "@/ui/Boton";
import { Cabecera } from "@/ui/Cabecera";
import { entero } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";
import { buscarOFF, porCodigoOFF } from "./off";

const normal = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const campo = "ventana min-h-11 w-full rounded-lg px-4 text-[16px] text-marfil placeholder:text-[#6F6A63] sm:text-[14px]";

type Pestaña = "buscar" | "plantillas" | "nuevo" | "off";

export function Anadir() {
  const router = useRouter();
  const q = useSearchParams();
  const comida = Number(q.get("comida") ?? 0);
  const fecha = q.get("fecha") ?? claveDia();
  const [pestaña, setPestaña] = useState<Pestaña>(q.get("q") ? "buscar" : "buscar");
  const [texto, setTexto] = useState(q.get("q") ?? "");
  const [elegido, setElegido] = useState<Alimento | null>(null);
  const [gramos, setGramos] = useState("");

  const datos = useConsulta(async (b) => {
    const recientes = await b.registrosComida.orderBy("fecha").reverse().limit(200).toArray();
    return {
      alimentos: await b.alimentos.toArray(),
      plantillas: await b.plantillasComida.toArray(),
      perfil: await b.perfil.get("yo"),
      objetivo: await objetivoVigente(b, fecha),
      enEsta: (await b.registrosComida.where("fecha").equals(fecha).toArray()).filter((r) => r.comida === comida),
      usos: recientes.reduce<Record<string, number>>((m, r) => ((m[r.alimentoId] = (m[r.alimentoId] ?? 0) + 1), m), {}),
    };
  });
  if (!datos) return <main className="min-h-dvh" />;
  const porId = Object.fromEntries(datos.alimentos.map((a) => [a.id, a]));
  const volver = () => router.push("/nutricion/");

  const elegir = (a: Alimento) => {
    setElegido(a);
    setGramos(String(a.racion ?? 100));
  };

  const añadir = async () => {
    const g = Number(gramos.replace(",", "."));
    if (!elegido || !(g > 0)) return;
    if (!porId[elegido.id]) await db().alimentos.put(elegido); // guarda los de Open Food Facts o nuevos
    await registrar(db(), fecha, comida, elegido, g);
    volver();
  };

  const hora = datos.perfil?.horasComidas[comida] ?? "";
  const nComidas = datos.perfil?.horasComidas.length ?? 4;
  const yaEnEsta = sumar(datos.enEsta);
  const metaKcal = datos.objetivo ? datos.objetivo.kcal / nComidas : 750;
  const metaProt = datos.objetivo ? datos.objetivo.proteina / nComidas : 34;

  const t = normal(texto.trim());
  const lista = datos.alimentos
    .filter((a) => (t ? normal(a.nombre).includes(t) : a.favorito || datos.usos[a.id]))
    .sort(
      (a, b) =>
        Number(!!b.favorito) - Number(!!a.favorito) || (datos.usos[b.id] ?? 0) - (datos.usos[a.id] ?? 0) || a.nombre.localeCompare(b.nombre, "es"),
    )
    .slice(0, 48);
  const sugeridos = t || lista.length >= 8 ? [] : datos.alimentos.filter((a) => a.origen === "base" && !lista.includes(a)).slice(0, 12 - lista.length);

  const PESTAÑAS: [Pestaña, string, string][] = [
    ["buscar", "Mis alimentos", "M4 6h16M4 12h16M4 18h10"],
    ["plantillas", "Comidas hechas", "M5 11h14a7 7 0 0 1-14 0zM12 4v3M8 5l1 2M16 5l-1 2"],
    ["off", "Supermercado", "M4 5h2l2 11h10l2-8H7M10 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01"],
    ["nuevo", "Crear alimento", "M12 5v14M5 12h14"],
  ];

  return (
    <main className="mx-auto grid max-w-[1280px] gap-5 px-[clamp(16px,3vw,32px)] pb-24 pt-8 lg:grid-cols-[280px_1fr] lg:items-start">
      <div className="lg:col-span-2">
        <Cabecera antetitulo={`Comida ${comida + 1} · ${hora}`} volver="/nutricion/" titulo={elegido ? "Cantidad" : "Añadir a la comida"} />
      </div>

      {/* Lateral: secciones y lo que llevas en esta comida */}
      <aside className="entrada flex flex-col gap-4 lg:sticky lg:top-[132px]">
        <div role="tablist" aria-label="Origen" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
          {PESTAÑAS.map(([k, n, d]) => {
            const on = pestaña === k && !elegido;
            return (
              <button
                key={k}
                role="tab"
                aria-selected={on}
                onClick={() => {
                  setElegido(null);
                  setPestaña(k);
                }}
                className={`group relative flex h-10 flex-none items-center gap-3 overflow-hidden whitespace-nowrap rounded-lg border px-3.5 text-[13px] font-medium transition-all duration-300 lg:h-11 ${
                  on ? "border-[var(--ln2)] bg-[var(--s2)] text-marfil" : "border-transparent text-acero hover:bg-[var(--s1)] hover:text-acero-claro"
                }`}
              >
                <span aria-hidden className={`absolute inset-y-2 left-0 w-0.5 rounded-full bg-rubi-brillo transition-transform duration-300 ${on ? "scale-y-100" : "scale-y-0"}`} />
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d={d} />
                </svg>
                {n}
              </button>
            );
          })}
        </div>

        <div className="caja rayado marco relative hidden overflow-hidden p-5 lg:block">
          <p className="text-[12px] text-texto-2">En esta comida</p>
          <p className="cifras mt-1 text-[30px] font-semibold leading-none tracking-[-0.03em] text-marfil">
            {entero(yaEnEsta.kcal)}
            <span className="ml-1 text-[13px] font-medium text-acero">/ ~{entero(metaKcal)} kcal</span>
          </p>
          <div className="mt-4 space-y-3">
            <MiniBarra nombre="Proteína" v={yaEnEsta.proteina} o={metaProt} rubi />
            <MiniBarra nombre="Calorías" v={yaEnEsta.kcal} o={metaKcal} />
          </div>
          {datos.enEsta.length > 0 && (
            <ul className="mt-4 space-y-1 border-t border-[var(--ln)] pt-3 text-[12px] text-texto-2">
              {datos.enEsta.map((r) => (
                <li key={r.id} className="flex justify-between gap-2">
                  <span className="truncate">{r.nombre}</span>
                  <span className="cifras flex-none">{entero(r.gramos)} g</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <section key={elegido ? "cantidad" : pestaña} className="cascada min-w-0 space-y-4">
        {elegido ? (
          <Cantidad
            a={elegido}
            gramos={gramos}
            setGramos={setGramos}
            onAñadir={añadir}
            onAtras={() => setElegido(null)}
            favorito={!!porId[elegido.id]?.favorito}
            onFavorito={async (v) => {
              const a = { ...elegido, favorito: v };
              setElegido(a);
              await db().alimentos.put(a);
            }}
          />
        ) : pestaña === "buscar" ? (
          <>
            <label className="relative block">
              <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-acero" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar: arroz, pollo, yogur…" aria-label="Buscar alimento" className={`${campo} h-12 pl-11`} />
            </label>
            <div className="flex items-baseline justify-between">
              <h2 className="text-[13px] font-medium text-texto-2">{t ? `Resultados (${lista.length})` : "Favoritos y más usados"}</h2>
              {t && lista.length === 0 && (
                <button type="button" onClick={() => setPestaña("off")} className="text-[12px] text-acero-claro underline underline-offset-2">
                  Buscar en el supermercado →
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
              {[...lista, ...sugeridos].map((a) => (
                <FichaAlimento key={a.id} a={a} usos={datos.usos[a.id]} onClick={() => elegir(a)} />
              ))}
            </div>
          </>
        ) : pestaña === "plantillas" ? (
          (["rapida", "densa"] as const).map((et) => (
            <div key={et} className="space-y-3">
              <h2 className="text-[13px] font-medium text-texto-2">{et === "rapida" ? "Rápidas de cocinar" : "Densas en calorías (para llegar a tu objetivo)"}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {datos.plantillas
                  .filter((p) => p.etiqueta === et)
                  .map((p) => {
                    const items = p.items.filter((i) => porId[i.alimentoId]);
                    const tot = sumar(items.map((i) => porGramos(porId[i.alimentoId], i.gramos)));
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={async () => {
                          await registrarPlantilla(db(), fecha, comida, p.id);
                          volver();
                        }}
                        className="caja elevable marco marco-hover group relative flex flex-col overflow-hidden text-left"
                      >
                        <div className="rayado relative flex h-20 items-end justify-between border-b border-[var(--ln)] px-4 pb-3">
                          <span className="reflejo" aria-hidden />
                          <span className="cifras text-[26px] font-semibold leading-none tracking-[-0.03em] text-marfil">
                            {entero(tot.kcal)}
                            <span className="ml-1 text-[12px] font-medium text-acero">kcal</span>
                          </span>
                          <span className="rounded-full border border-[rgba(179,18,42,.35)] bg-[rgba(179,18,42,.1)] px-2 py-0.5 text-[11px] font-medium text-rubi-texto">
                            {entero(tot.proteina)} g proteína
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <p className="text-[14px] font-medium leading-snug text-marfil">{p.nombre}</p>
                          <p className="mt-1.5 line-clamp-2 text-[12px] text-texto-2">{items.map((i) => `${porId[i.alimentoId].nombre} ${i.gramos} g`).join(" · ")}</p>
                          <span className="mt-auto flex items-center justify-between pt-3 text-[12px] font-medium text-acero-claro">
                            Añadir a la comida {comida + 1}
                            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                          </span>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          ))
        ) : pestaña === "off" ? (
          <BuscarOFF onElegir={elegir} />
        ) : (
          <NuevoAlimento onCreado={elegir} />
        )}
      </section>
    </main>
  );
}

function FichaAlimento({ a, usos, onClick }: { a: Alimento; usos?: number; onClick: () => void }) {
  const total = a.proteina * 4 + a.carbohidratos * 4 + a.grasa * 9 || 1;
  return (
    <button type="button" onClick={onClick} className="caja elevable group relative flex flex-col overflow-hidden p-4 text-left">
      <span className="reflejo" aria-hidden />
      <div className="flex items-start justify-between gap-2">
        <span className="cifras text-[22px] font-semibold leading-none tracking-[-0.03em] text-marfil">
          {a.kcal}
          <span className="ml-1 text-[11px] font-medium tracking-normal text-acero">kcal/100 g</span>
        </span>
        {a.favorito ? <span className="baguette mt-0.5" style={{ height: 12, width: 3 }} aria-label="Favorito" /> : usos ? <span className="text-[11px] text-acero">×{usos}</span> : null}
      </div>
      <p className="mt-3 line-clamp-2 min-h-[2.6em] text-[13px] font-medium leading-snug text-acero-claro group-hover:text-marfil">{a.nombre}</p>
      <div className="mt-3 flex h-1 overflow-hidden rounded-full bg-[rgba(255,255,255,.06)]" aria-hidden>
        <span className="bg-rubi-brillo" style={{ width: `${((a.proteina * 4) / total) * 100}%` }} />
        <span className="bg-acero-claro" style={{ width: `${((a.carbohidratos * 4) / total) * 100}%` }} />
        <span className="bg-acero" style={{ width: `${((a.grasa * 9) / total) * 100}%` }} />
      </div>
      <p className="cifras mt-2 text-[11px] text-texto-2">
        P {a.proteina} · C {a.carbohidratos} · G {a.grasa}
      </p>
    </button>
  );
}

function MiniBarra({ nombre, v, o, rubi = false }: { nombre: string; v: number; o: number; rubi?: boolean }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px]">
        <span className="text-texto-2">{nombre}</span>
        <span className="cifras text-acero-claro">
          {entero(v)} / {entero(o)}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[rgba(255,255,255,.06)]">
        <div className={`llenar h-full rounded-full ${rubi ? "bg-rubi-brillo" : "bg-acero-claro"}`} style={{ width: `${Math.min(v / Math.max(o, 1), 1) * 100}%` }} />
      </div>
    </div>
  );
}

function Cantidad({
  a,
  gramos,
  setGramos,
  onAñadir,
  onAtras,
  favorito,
  onFavorito,
}: {
  a: Alimento;
  gramos: string;
  setGramos: (v: string) => void;
  onAñadir: () => void;
  onAtras: () => void;
  favorito: boolean;
  onFavorito: (v: boolean) => void;
}) {
  const g = Number(gramos.replace(",", ".")) || 0;
  const m = porGramos(a, g);
  const atajos = Array.from(new Set([a.racion, 50, 100, 150, 200, 250].filter((x): x is number => !!x))).slice(0, 6);
  return (
    <div className="caja rayado marco relative overflow-hidden p-6 sm:p-8">
      <span className="reflejo" aria-hidden />
      <div className="grid gap-8 md:grid-cols-[1fr_1fr]">
        <div>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-marfil">{a.nombre}</h2>
          <p className="cifras mt-1 text-[13px] text-texto-2">
            Por 100 g: {a.kcal} kcal · P {a.proteina} · C {a.carbohidratos} · G {a.grasa}
          </p>
          <label className="mt-6 block">
            <span className="text-[12px] text-texto-2">Gramos</span>
            <input autoFocus inputMode="decimal" value={gramos} onChange={(e) => setGramos(e.target.value)} className={`${campo} cifras mt-1.5 h-16 text-center text-[32px] font-semibold`} />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {atajos.map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => setGramos(String(x))}
                className={`h-8 rounded-lg border px-3 text-[12px] font-medium transition-colors ${g === x ? "border-acero-claro bg-[var(--s2)] text-marfil" : "border-[var(--ln2)] text-acero hover:text-marfil"}`}
              >
                {x} g{x === a.racion ? " · ración" : ""}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col">
          <p className="text-[12px] text-texto-2">Vas a añadir</p>
          <p className="cifras mt-1 text-[48px] font-semibold leading-none tracking-[-0.03em] text-marfil">
            {entero(m.kcal)}
            <span className="ml-1.5 text-[15px] font-medium text-acero">kcal</span>
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2">
            {(
              [
                ["Proteína", m.proteina, true],
                ["Carbohidratos", m.carbohidratos, false],
                ["Grasa", m.grasa, false],
              ] as const
            ).map(([n, v, r]) => (
              <div key={n} className={`rounded-lg border p-3 ${r ? "border-[rgba(179,18,42,.35)] bg-[rgba(179,18,42,.08)]" : "border-[var(--ln)] bg-[var(--s2)]"}`}>
                <p className={`cifras text-[20px] font-semibold ${r ? "text-rubi-texto" : "text-marfil"}`}>{entero(v)} g</p>
                <p className="mt-0.5 text-[11px] text-texto-2">{n}</p>
              </div>
            ))}
          </div>
          <div className="mt-auto flex gap-2 pt-6">
            <Boton className="flex-1" onClick={onAñadir}>
              Añadir
            </Boton>
            <Boton variante="contorno" onClick={onAtras}>
              Atrás
            </Boton>
          </div>
          <label className="mt-4 flex items-center gap-3 text-[13px] text-acero-claro">
            <input type="checkbox" checked={favorito} onChange={(e) => onFavorito(e.target.checked)} />
            Guardar como favorito
          </label>
        </div>
      </div>
    </div>
  );
}

function BuscarOFF({ onElegir }: { onElegir: (a: Alimento) => void }) {
  const [texto, setTexto] = useState("");
  const [estado, setEstado] = useState<"" | "buscando" | "error">("");
  const [res, setRes] = useState<Alimento[]>([]);
  const buscar = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = texto.trim();
    if (!v) return;
    setEstado("buscando");
    try {
      if (/^\d{8,14}$/.test(v)) {
        const a = await porCodigoOFF(v);
        setRes(a ? [a] : []);
      } else setRes(await buscarOFF(v));
      setEstado("");
    } catch {
      setEstado("error");
    }
  };
  return (
    <Tarjeta titulo="Buscar en Open Food Facts (productos de supermercado)">
      <form onSubmit={buscar} className="flex gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre o código de barras" className={campo} />
        <Boton type="submit">Buscar</Boton>
      </form>
      <p className="mt-2 text-[13px] text-texto-2">Necesita conexión. Revisa los valores: los suben otros usuarios.</p>
      {estado === "buscando" && <p className="mt-3 text-acero-claro">Buscando…</p>}
      {estado === "error" && <p className="mt-3 text-acero-claro">No se ha podido conectar con Open Food Facts.</p>}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
        {res.map((a) => (
          <FichaAlimento key={a.id} a={a} onClick={() => onElegir(a)} />
        ))}
      </div>
    </Tarjeta>
  );
}

function NuevoAlimento({ onCreado }: { onCreado: (a: Alimento) => void }) {
  const [f, setF] = useState({ nombre: "", kcal: "", proteina: "", carbohidratos: "", grasa: "" });
  const n = (s: string) => Number(s.replace(",", ".")) || 0;
  return (
    <Tarjeta titulo="Valores por 100 g">
      <form
        className="grid grid-cols-2 gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!f.nombre.trim()) return;
          const a: Alimento = {
            id: `propio-${Date.now()}`,
            nombre: f.nombre.trim(),
            kcal: n(f.kcal),
            proteina: n(f.proteina),
            carbohidratos: n(f.carbohidratos),
            grasa: n(f.grasa),
            origen: "propio",
          };
          await db().alimentos.add(a);
          onCreado(a);
        }}
      >
        <label className="col-span-2 flex flex-col gap-1">
          <span className="versalitas text-[12px] text-texto-2">Nombre</span>
          <input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} className={campo} />
        </label>
        {(["kcal", "proteina", "carbohidratos", "grasa"] as const).map((k) => (
          <label key={k} className="flex flex-col gap-1">
            <span className="versalitas text-[12px] text-texto-2">{{ kcal: "Kcal", proteina: "Proteína", carbohidratos: "Carbohidratos", grasa: "Grasa" }[k]}</span>
            <input inputMode="decimal" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${campo} cifras text-center text-[20px]`} />
          </label>
        ))}
        <Boton type="submit" className="col-span-2">
          Crear y añadir
        </Boton>
      </form>
    </Tarjeta>
  );
}
