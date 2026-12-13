"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { claveDia } from "@/dominio/fechas";
import { porGramos, sumar } from "@/dominio/macros";
import { db } from "@/datos/db";
import { registrar, registrarPlantilla } from "@/datos/nutricion";
import type { Alimento } from "@/datos/tipos";
import { useConsulta } from "@/datos/useDb";
import { Boton } from "@/ui/Boton";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { entero } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";
import { buscarOFF, porCodigoOFF } from "./off";

const normal = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const campo = "min-h-12 w-full rounded-[14px] border border-acero-sombra bg-black/30 px-4 text-[16px] text-marfil placeholder:text-texto-2";

type Pestaña = "buscar" | "plantillas" | "nuevo" | "off";

export function Anadir() {
  const router = useRouter();
  const q = useSearchParams();
  const comida = Number(q.get("comida") ?? 0);
  const fecha = q.get("fecha") ?? claveDia();
  const [pestaña, setPestaña] = useState<Pestaña>("buscar");
  const [texto, setTexto] = useState(q.get("q") ?? "");
  const [elegido, setElegido] = useState<Alimento | null>(null);
  const [gramos, setGramos] = useState("");

  const datos = useConsulta(async (b) => ({
    alimentos: await b.alimentos.toArray(),
    plantillas: await b.plantillasComida.toArray(),
    perfil: await b.perfil.get("yo"),
  }));
  if (!datos) return <Pagina>{null}</Pagina>;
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

  if (elegido) {
    const g = Number(gramos.replace(",", ".")) || 0;
    const m = porGramos(elegido, g);
    return (
      <Pagina>
        <Cabecera antetitulo={`Comida ${comida + 1} · ${hora}`} titulo="Cantidad" />
        <Tarjeta>
          <h2 className="text-[19px] text-marfil">{elegido.nombre}</h2>
          <p className="cifras mt-1 text-[15px] text-texto-2">
            Por 100 g: {elegido.kcal} kcal · {elegido.proteina} P · {elegido.carbohidratos} C · {elegido.grasa} G
          </p>
          <label className="mt-4 flex flex-col gap-1">
            <span className="versalitas text-[12px] text-texto-2">Gramos</span>
            <input autoFocus inputMode="decimal" value={gramos} onChange={(e) => setGramos(e.target.value)} className={`${campo} cifras text-center text-[28px]`} />
          </label>
          <p className="cifras mt-4 text-center text-[20px] text-marfil">
            {entero(m.kcal)} kcal · {entero(m.proteina)} g proteína
          </p>
          <div className="mt-4 flex gap-2">
            <Boton className="flex-1" onClick={añadir}>
              Añadir
            </Boton>
            <Boton variante="contorno" onClick={() => setElegido(null)}>
              Atrás
            </Boton>
          </div>
          <label className="mt-4 flex min-h-10 items-center gap-3 text-[14px] text-acero-claro">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[#C2183A]"
              defaultChecked={!!porId[elegido.id]?.favorito}
              onChange={async (e) => {
                const a = { ...elegido, favorito: e.target.checked };
                setElegido(a);
                await db().alimentos.put(a);
              }}
            />
            Favorito
          </label>
        </Tarjeta>
      </Pagina>
    );
  }

  const t = normal(texto.trim());
  const lista = datos.alimentos
    .filter((a) => (t ? normal(a.nombre).includes(t) : a.favorito))
    .sort((a, b) => Number(!!b.favorito) - Number(!!a.favorito) || a.nombre.localeCompare(b.nombre, "es"))
    .slice(0, 40);

  return (
    <Pagina>
      <Cabecera antetitulo={`Comida ${comida + 1} · ${hora}`} volver="/nutricion/" titulo="Añadir" />

      <div role="tablist" className="-mx-4 flex gap-2 overflow-x-auto px-4">
        {(
          [
            ["buscar", "Mis alimentos"],
            ["plantillas", "Comidas"],
            ["off", "Open Food Facts"],
            ["nuevo", "Nuevo"],
          ] as [Pestaña, string][]
        ).map(([k, n]) => (
          <button
            key={k}
            role="tab"
            aria-selected={pestaña === k}
            onClick={() => setPestaña(k)}
            className={`h-9 whitespace-nowrap rounded-lg border px-3.5 text-[13px] transition-colors ${pestaña === k ? "border-acero-claro text-marfil" : "border-acero-sombra/60 text-texto-2"}`}
          >
            {n}
          </button>
        ))}
      </div>

      {pestaña === "buscar" && (
        <Tarjeta>
          <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar: arroz, pollo, yogur…" className={campo} />
          {!t && lista.length === 0 && <p className="mt-3 text-[14px] text-texto-2">Escribe para buscar. Marca alimentos como favoritos para verlos aquí.</p>}
          <ul className="mt-2">
            {lista.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => elegir(a)} className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-acero-sombra/30 text-left">
                  <span className="text-[15px] text-acero-claro">
                    {a.favorito && <span className="baguette mr-2 align-middle" style={{ height: 10, width: 4 }} />}
                    {a.nombre}
                  </span>
                  <span className="cifras shrink-0 text-[15px] text-texto-2">{a.kcal} kcal</span>
                </button>
              </li>
            ))}
          </ul>
        </Tarjeta>
      )}

      {pestaña === "plantillas" &&
        (["rapida", "densa"] as const).map((et) => (
          <Tarjeta key={et} titulo={et === "rapida" ? "Rápidas de cocinar" : "Densas en calorías"}>
            {datos.plantillas
              .filter((p) => p.etiqueta === et)
              .map((p) => {
                const tot = sumar(p.items.filter((i) => porId[i.alimentoId]).map((i) => porGramos(porId[i.alimentoId], i.gramos)));
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={async () => {
                      await registrarPlantilla(db(), fecha, comida, p.id);
                      volver();
                    }}
                    className="flex min-h-14 w-full items-center justify-between gap-3 border-b border-acero-sombra/30 py-2 text-left last:border-0"
                  >
                    <span className="text-[15px] text-acero-claro">{p.nombre}</span>
                    <span className="cifras shrink-0 text-right text-[15px] text-texto-2">
                      {entero(tot.kcal)} kcal
                      <br />
                      {entero(tot.proteina)} g P
                    </span>
                  </button>
                );
              })}
          </Tarjeta>
        ))}

      {pestaña === "off" && <BuscarOFF onElegir={elegir} />}
      {pestaña === "nuevo" && <NuevoAlimento onCreado={elegir} />}
    </Pagina>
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
    <Tarjeta>
      <form onSubmit={buscar} className="flex gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre o código de barras" className={campo} />
        <Boton type="submit">Buscar</Boton>
      </form>
      <p className="mt-2 text-[13px] text-texto-2">Necesita conexión. Revisa los valores: los suben otros usuarios.</p>
      {estado === "buscando" && <p className="mt-3 text-acero-claro">Buscando…</p>}
      {estado === "error" && <p className="mt-3 text-acero-claro">No se ha podido conectar con Open Food Facts.</p>}
      <ul className="mt-2">
        {res.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => onElegir(a)} className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-acero-sombra/30 text-left">
              <span className="text-[15px] text-acero-claro">{a.nombre}</span>
              <span className="cifras shrink-0 text-[15px] text-texto-2">{a.kcal} kcal</span>
            </button>
          </li>
        ))}
      </ul>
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
