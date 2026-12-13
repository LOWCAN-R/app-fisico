"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { claveDia, desdeClave, diaSemana, inicioSemana, sumarDias } from "@/dominio/fechas";
import { sumar } from "@/dominio/macros";
import { revisarAjuste } from "@/datos/ajustes";
import { db } from "@/datos/db";
import { rutinaDeHoy, sesionAbierta, sesionesDeLaSemana } from "@/datos/entreno";
import { objetivoVigente, registrosDelDia } from "@/datos/nutricion";
import { useConsulta } from "@/datos/useDb";
import { Dial } from "@/ui/Dial";
import { Odometro } from "@/ui/Odometro";
import { decimal, entero } from "@/ui/formato";

const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const horaMadrid = () =>
  new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Madrid" }).format(new Date());
const COMIDAS = ["Comida 1", "Comida 2", "Comida 3", "Comida 4"];
const LETRAS = ["L", "M", "X", "J", "V", "S", "D"];
const minutos = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return a * 60 + b;
};
const saludo = (h: string) => {
  const n = Number(h.slice(0, 2));
  return n < 6 ? "Buenas noches" : n < 14 ? "Buenos días" : n < 21 ? "Buenas tardes" : "Buenas noches";
};

export function Inicio() {
  const hoy = claveDia();
  const [hora, setHora] = useState("");
  const [peso, setPeso] = useState("");
  const [avisoCerrado, setAvisoCerrado] = useState(false);
  useEffect(() => {
    revisarAjuste(db(), hoy);
    const tic = () => setHora(horaMadrid());
    const t0 = setTimeout(tic, 0);
    const t = setInterval(tic, 30_000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, [hoy]);

  const datos = useConsulta(async (b) => {
    const perfil = await b.perfil.get("yo");
    const objetivo = await objetivoVigente(b, hoy);
    const registros = await registrosDelDia(b, hoy);
    const pesos = (await b.pesos.orderBy("fecha").reverse().limit(21).toArray()).reverse();
    const rutina = await rutinaDeHoy(b, hoy);
    const abierta = await sesionAbierta(b);
    const semana = await sesionesDeLaSemana(b, hoy);
    const diasRutina = (await b.diasRutina.toArray()).filter((d) => !d.opcional).map((d) => d.dia);
    const supl = await b.suplementos.get(hoy);
    const pendientes = await b.sugerenciasAjuste.where("estado").equals("pendiente").count();
    return { perfil, objetivo, registros, pesos, rutina, abierta, semana, diasRutina, supl, pendientes };
  });

  if (!datos?.perfil || !datos.objetivo) return <main className="min-h-dvh" />;
  const { perfil, objetivo, registros, pesos, rutina, abierta, semana, diasRutina, supl, pendientes } = datos;
  const total = sumar(registros);
  const ultimo = pesos.at(-1);
  const pesoHoy = ultimo?.fecha === hoy ? ultimo : undefined;
  const ahora = hora ? minutos(hora) : -1;
  const proxima = hora ? perfil.horasComidas.findIndex((h) => minutos(h) > ahora) : -1;
  const hechaHoy = semana.some((s) => s.fecha === hoy && s.fin);
  const quedan = Math.round(objetivo.kcal - total.kcal);
  const media = (arr: { kg: number }[]) => arr.reduce((s, p) => s + p.kg, 0) / Math.max(arr.length, 1);
  const media7 = media(pesos.slice(-7));
  const mediaAntes = pesos.length > 7 ? media(pesos.slice(-14, -7)) : undefined;
  const lunes = inicioSemana(hoy);
  const hoyN = diaSemana(hoy);

  const tarjetas: TarjetaDia[] = [];
  tarjetas.push({
    href: abierta || (rutina && !hechaHoy) ? (abierta ? "/entreno/sesion/" : "/entreno/") : "/entreno/",
    etiqueta: "Entreno",
    titulo: rutina ? rutina.nombre : "Descanso",
    cifra: rutina ? String(rutina.ejercicios.length) : "—",
    unidad: rutina ? "ejercicios" : "",
    meta: rutina ? `${rutina.ejercicios.reduce((s, e) => s + e.series, 0)} series` : "Recupera y come bien",
    hora: rutina ? perfil.horaEntreno : "",
    estado: hechaHoy ? "hecho" : abierta ? "curso" : rutina ? "siguiente" : "libre",
    visual: <Barras n={rutina?.ejercicios.length ?? 0} />,
  });
  perfil.horasComidas.forEach((h, i) => {
    const m = sumar(registros.filter((r) => r.comida === i));
    tarjetas.push({
      href: `/nutricion/anadir/?comida=${i}&fecha=${hoy}`,
      etiqueta: "Nutrición",
      titulo: COMIDAS[i] ?? `Comida ${i + 1}`,
      cifra: m.kcal ? entero(m.kcal) : "—",
      unidad: m.kcal ? "kcal" : "",
      meta: m.kcal ? `${entero(m.proteina)} g proteína` : "Sin registrar",
      hora: h,
      estado: m.kcal ? "hecho" : i === proxima ? "siguiente" : ahora >= 0 && minutos(h) < ahora ? "pasada" : "pendiente",
      visual: <Anillo f={m.kcal / Math.max(objetivo.kcal / perfil.horasComidas.length, 1)} />,
    });
  });

  const minsProxima = proxima >= 0 ? minutos(perfil.horasComidas[proxima]) - ahora : -1;

  return (
    <main className="cascada mx-auto grid max-w-[1280px] gap-4 px-[clamp(16px,3vw,32px)] pb-28 pt-8">
      <header className="banda flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1.5 text-[12px] text-texto-2 first-letter:uppercase">{fechaLarga.format(desdeClave(hoy))}</p>
          <h1 className="cifras text-[26px] font-semibold leading-tight tracking-[-0.025em] text-marfil sm:text-[30px]">
            {hora ? saludo(hora) : "Hola"}, Álvaro
          </h1>
        </div>
        {pendientes > 0 && (
          <Link href="/nutricion/objetivos/" className="aviso flex items-center gap-2 rounded-full border border-[rgba(179,18,42,.35)] bg-[rgba(179,18,42,.1)] px-3 py-1.5 text-[12px] font-medium text-rubi-texto">
            <span className="latido h-1.5 w-1.5 bg-rubi-brillo" /> Ajuste de calorías para revisar →
          </Link>
        )}
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.55fr_1fr_1fr]">
        {/* Esfera del día */}
        <div className="caja rayado marco relative flex flex-col items-center gap-6 overflow-hidden p-6 sm:flex-row sm:items-center">
          <span className="reflejo" aria-hidden />
          <Dial kcal={total.kcal} kcalObjetivo={objetivo.kcal} proteina={total.proteina} proteinaObjetivo={objetivo.proteina} tamaño={200} />
          <div className="w-full min-w-0 flex-1">
            <p className="text-[12px] text-texto-2">Calorías de hoy</p>
            <p className="cifras mt-1 text-[44px] font-semibold leading-none tracking-[-0.03em] text-marfil">
              <Odometro texto={entero(total.kcal)} />
              <span className="ml-1.5 text-[15px] font-medium tracking-normal text-acero">/ {entero(objetivo.kcal)}</span>
            </p>
            <p className="mt-2 text-[13px] text-acero-claro">
              {quedan >= 0 ? `Te quedan ${entero(quedan)} kcal` : `${entero(-quedan)} kcal por encima`}
            </p>
            <div className="mt-5 space-y-3">
              <Macro nombre="Proteína" v={total.proteina} o={objetivo.proteina} rubi />
              <Macro nombre="Carbohidratos" v={total.carbohidratos} o={objetivo.carbohidratos} />
              <Macro nombre="Grasa" v={total.grasa} o={objetivo.grasa} />
            </div>
          </div>
        </div>

        {/* Peso */}
        <div className="caja marco marco-hover relative flex flex-col overflow-hidden p-6">
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-texto-2">Peso · media 7 días</p>
            <Link href="/progreso/" className="text-[12px] text-acero transition-colors hover:text-marfil">
              Ver →
            </Link>
          </div>
          <p className="cifras mt-2 text-[34px] font-semibold leading-none tracking-[-0.03em] text-marfil">
            {pesos.length ? decimal(media7) : "—"}
            <span className="ml-1 text-[14px] font-medium text-acero">kg</span>
          </p>
          {mediaAntes !== undefined && (
            <p className={`mt-1.5 text-[12px] ${media7 >= mediaAntes ? "text-acero-claro" : "text-rubi-texto"}`}>
              {media7 >= mediaAntes ? "▲" : "▼"} {decimal(Math.abs(media7 - mediaAntes))} kg frente a la semana anterior
            </p>
          )}
          <Sparkline valores={pesos.map((p) => p.kg)} />
          {!pesoHoy ? (
            <form
              className="mt-auto flex gap-2 pt-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const kg = Number(peso.replace(",", "."));
                if (kg > 30 && kg < 250) await db().pesos.put({ fecha: hoy, kg });
              }}
            >
              <input
                inputMode="decimal"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
                placeholder={ultimo ? decimal(ultimo.kg) : "64,0"}
                aria-label="Peso de esta mañana en kg"
                className="ventana cifras h-9 w-full min-w-0 px-3 text-[15px]"
              />
              <button type="submit" className="acero h-9 flex-none rounded-lg px-4 text-[13px] transition-colors">
                Guardar
              </button>
            </form>
          ) : (
            <p className="mt-auto pt-4 text-[12px] text-texto-2">Hoy: {decimal(pesoHoy.kg)} kg ✓</p>
          )}
        </div>

        {/* Semana */}
        <div className="caja marco marco-hover relative flex flex-col p-6">
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-texto-2">Esta semana</p>
            <Link href="/entreno/" className="text-[12px] text-acero transition-colors hover:text-marfil">
              Rutina →
            </Link>
          </div>
          <p className="cifras mt-2 text-[34px] font-semibold leading-none tracking-[-0.03em] text-marfil">
            {semana.filter((s) => s.fin).length}
            <span className="ml-1 text-[14px] font-medium text-acero">/ {diasRutina.length} sesiones</span>
          </p>
          <div className="mt-auto grid grid-cols-7 gap-1.5 pt-6">
            {LETRAS.map((l, d) => {
              const fecha = sumarDias(lunes, d);
              const hecho = semana.some((s) => s.fecha === fecha && s.fin);
              const toca = diasRutina.includes(d);
              const esHoy = d === hoyN;
              return (
                <div key={d} className="flex flex-col items-center gap-1.5">
                  <span
                    className={`aspect-square w-full rounded-md border ${
                      hecho
                        ? "border-marfil bg-marfil"
                        : esHoy
                          ? "latido border-rubi-brillo bg-[rgba(179,18,42,.12)]"
                          : toca
                            ? "border-[var(--ln2)] bg-[var(--s2)]"
                            : "border-[var(--ln)] bg-transparent"
                    }`}
                    style={{ animationDelay: `${d * 60}ms` }}
                    title={toca ? "Día de entreno" : "Descanso"}
                  />
                  <span className={`text-[11px] ${esHoy ? "text-marfil" : "text-acero"}`}>{l}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mt-4 flex items-baseline justify-between">
        <h2 className="cifras text-[18px] font-semibold tracking-[-0.02em] text-marfil">Tu día</h2>
        <span className="text-[12px] text-texto-2">{tarjetas.filter((t) => t.estado === "hecho").length} de {tarjetas.length} hechas</span>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
        {tarjetas.map((t, i) => (
          <TarjetaDelDia key={i} {...t} />
        ))}
        {perfil.creatina && (
          <button
            type="button"
            onClick={() => db().suplementos.put({ ...(supl ?? { fecha: hoy }), fecha: hoy, creatina: !supl?.creatina })}
            className="caja elevable relative flex flex-col overflow-hidden text-left"
            aria-pressed={!!supl?.creatina}
          >
            <div className="rayado relative flex h-[96px] items-center justify-center border-b border-[var(--ln)] sm:h-[116px]">
              <span className={`flex h-11 w-11 items-center justify-center rounded-full border text-[18px] transition-all duration-300 ${supl?.creatina ? "scale-100 border-marfil bg-marfil text-[#0c0b0a]" : "border-[var(--ln2)] text-acero"}`}>
                {supl?.creatina ? "✓" : "+"}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <Pastilla estado={supl?.creatina ? "hecho" : "pendiente"} />
              <p className="mt-3 text-[14px] font-medium text-marfil">Creatina</p>
              <p className="mt-0.5 text-[12px] text-texto-2">3–5 g, cualquier hora</p>
            </div>
          </button>
        )}
      </section>

      {minsProxima > 0 && !avisoCerrado && (
        <div role="status" className="aviso fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-40 w-[min(340px,calc(100vw-32px))] overflow-hidden rounded-xl border border-[var(--ln2)] bg-[rgba(24,22,20,.92)] shadow-[0_20px_50px_rgba(0,0,0,.5)] backdrop-blur">
          <div className="flex items-start gap-3 p-4">
            <span className="latido mt-1.5 h-2 w-2 flex-none bg-rubi-brillo" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-marfil">
                Próxima comida en {minsProxima >= 60 ? `${Math.floor(minsProxima / 60)} h ` : ""}
                {minsProxima % 60} min
              </p>
              <p className="mt-0.5 text-[12px] text-texto-2">
                {COMIDAS[proxima]} a las {perfil.horasComidas[proxima]} ·{" "}
                <Link href={`/nutricion/anadir/?comida=${proxima}&fecha=${hoy}`} className="text-acero-claro underline underline-offset-2">
                  Apuntar
                </Link>
              </p>
            </div>
            <button type="button" onClick={() => setAvisoCerrado(true)} aria-label="Cerrar aviso" className="-m-1 p-1 text-acero hover:text-marfil">
              ✕
            </button>
          </div>
          <span className="cuenta block h-0.5 bg-gradient-to-r from-marfil to-rubi-brillo" />
        </div>
      )}
    </main>
  );
}

type Estado = "hecho" | "curso" | "siguiente" | "pendiente" | "pasada" | "libre";
type TarjetaDia = {
  href: string;
  etiqueta: string;
  titulo: string;
  cifra: string;
  unidad: string;
  meta: string;
  hora: string;
  estado: Estado;
  visual: ReactNode;
};

const ESTADOS: Record<Estado, [string, string]> = {
  hecho: ["Hecho", "text-acero-claro bg-[rgba(201,196,187,.08)] border-[rgba(201,196,187,.18)]"],
  curso: ["En curso", "text-rubi-texto bg-[rgba(179,18,42,.12)] border-[rgba(179,18,42,.35)]"],
  siguiente: ["Siguiente", "text-rubi-texto bg-[rgba(179,18,42,.12)] border-[rgba(179,18,42,.35)]"],
  pendiente: ["Pendiente", "text-acero bg-transparent border-[var(--ln2)]"],
  pasada: ["Sin apuntar", "text-acero bg-transparent border-[var(--ln2)]"],
  libre: ["Libre", "text-acero bg-transparent border-[var(--ln2)]"],
};

function Pastilla({ estado }: { estado: Estado }) {
  const [texto, cls] = ESTADOS[estado];
  return (
    <span className={`flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${cls}`}>
      {(estado === "siguiente" || estado === "curso") && <span className="latido h-1.5 w-1.5 bg-rubi-brillo" />}
      {texto}
    </span>
  );
}

function TarjetaDelDia(t: TarjetaDia) {
  return (
    <Link href={t.href} className="caja elevable marco marco-hover group relative flex flex-col overflow-hidden">
      <div className="rayado relative flex h-[96px] items-center justify-center overflow-hidden border-b border-[var(--ln)] sm:h-[116px]">
        <span className="reflejo" aria-hidden />
        {t.visual}
        <span className="absolute left-3 top-3 text-[11px] text-acero">{t.etiqueta}</span>
        {t.hora && <span className="cifras absolute right-3 top-3 text-[12px] text-acero-claro">{t.hora}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <Pastilla estado={t.estado} />
        <p className="cifras mt-3 text-[24px] font-semibold leading-none tracking-[-0.03em] text-marfil">
          {t.cifra}
          {t.unidad && <span className="ml-1 text-[12px] font-medium tracking-normal text-acero">{t.unidad}</span>}
        </p>
        <p className="mt-2 truncate text-[14px] font-medium text-marfil">{t.titulo}</p>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className="truncate text-[12px] text-texto-2">{t.meta}</p>
          <span className="text-acero transition-transform duration-300 group-hover:translate-x-1 group-hover:text-marfil">→</span>
        </div>
      </div>
    </Link>
  );
}

function Macro({ nombre, v, o, rubi = false }: { nombre: string; v: number; o: number; rubi?: boolean }) {
  const f = Math.min(v / Math.max(o, 1), 1);
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-[12px]">
        <span className="text-texto-2">{nombre}</span>
        <span className="cifras text-acero-claro">
          {entero(v)} <span className="text-acero">/ {entero(o)} g</span>
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[rgba(255,255,255,.06)]">
        <div
          className={`llenar h-full rounded-full ${rubi ? "bg-rubi-brillo" : "bg-gradient-to-r from-acero to-acero-claro"}`}
          style={{ width: `${f * 100}%` }}
        />
      </div>
    </div>
  );
}

function Sparkline({ valores }: { valores: number[] }) {
  if (valores.length < 2) return <p className="mt-4 text-[12px] text-texto-2">Apunta tu peso unos días para ver la tendencia.</p>;
  const min = Math.min(...valores) - 0.2;
  const max = Math.max(...valores) + 0.2;
  const W = 260;
  const H = 64;
  const pts = valores.map((v, i) => [(i / (valores.length - 1)) * W, H - ((v - min) / (max - min)) * (H - 8) - 4]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts.at(-1)!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 h-16 w-full overflow-visible" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="spark" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgba(237,234,228,.14)" />
          <stop offset="1" stopColor="rgba(237,234,228,0)" />
        </linearGradient>
      </defs>
      <path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#spark)" />
      <path d={d} fill="none" stroke="#C9C4BB" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="arco" style={{ ["--total" as string]: 600, strokeDasharray: 600 }} />
      <circle cx={lx} cy={ly} r="3.5" fill="#C2183A" />
      <circle cx={lx} cy={ly} r="3.5" fill="none" stroke="#C2183A">
        <animate attributeName="r" values="3.5;10" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values=".8;0" dur="1.8s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

function Barras({ n }: { n: number }) {
  if (!n)
    return (
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden>
        <path d="M36 14a16 16 0 1 0 6 26 13 13 0 0 1-6-26z" fill="none" stroke="#8F8A82" strokeWidth="1.5" />
      </svg>
    );
  return (
    <div className="flex h-12 items-end gap-1.5" aria-hidden>
      {Array.from({ length: Math.min(n, 8) }, (_, i) => (
        <span
          key={i}
          className="llenar w-2 rounded-sm bg-gradient-to-t from-acero-sombra to-acero-claro"
          style={{ height: `${40 + ((i * 37) % 60)}%`, animationDelay: `${i * 70}ms`, transformOrigin: "bottom" }}
        />
      ))}
    </div>
  );
}

function Anillo({ f }: { f: number }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const v = Math.min(f, 1);
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="3" />
      <circle
        className="arco"
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke={v >= 0.95 ? "#EDEAE4" : "#C9C4BB"}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - v)}
        transform="rotate(-90 32 32)"
        style={{ ["--total" as string]: c }}
      />
    </svg>
  );
}
