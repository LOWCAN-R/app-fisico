"use client";

import { useState } from "react";
import { aplicarAccion, leerAcciones } from "@/asesor/aplicar";
import { contextoAsesor } from "@/asesor/contexto";
import type { Accion } from "@/asesor/tipos";
import { db } from "@/datos/db";

export const URL_ASESOR = "https://claude.ai/artifact/A8nQBQgTPEr1EQdBGr7eWw";

const describir = (a: Accion) =>
  a.tipo === "comida"
    ? `${a.titulo} → comida ${a.comida + 1} (${a.items.length} alimentos)`
    : a.tipo === "objetivo"
      ? `Objetivo: ${a.kcal} kcal · ${a.proteina} g proteína`
      : `Carga: ${a.ejercicioId} ${String(a.peso).replace(".", ",")} kg × ${a.repsMin}-${a.repsMax}`;

/**
 * Botones del asesor: «Asesor» copia tus datos y abre el chat en Claude (usa tu
 * cuenta, sin coste por mensaje); «Pegar del asesor» aplica lo que te propone.
 */
export function BotonesAsesor({ ambito }: { ambito: "nutricion" | "entreno" }) {
  const [estado, setEstado] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [texto, setTexto] = useState("");
  const [hechos, setHechos] = useState<string[]>([]);
  const [respaldo, setRespaldo] = useState("");
  const acciones = leerAcciones(texto);

  const abrir = async () => {
    setEstado("Preparando…");
    const ventana = window.open("about:blank", "_blank");
    const promesa = contextoAsesor(db()).then((c) => JSON.stringify(c));
    try {
      // ClipboardItem con promesa: Safari solo deja copiar dentro del toque.
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": promesa.then((t) => new Blob([t], { type: "text/plain" })) })]);
      } else {
        await navigator.clipboard.writeText(await promesa);
      }
      setEstado("Datos copiados. Pégalos en el chat.");
      setRespaldo("");
    } catch {
      setEstado("Copia el texto de abajo y pégalo en el chat.");
      setRespaldo(await promesa);
    }
    if (ventana) ventana.location.href = URL_ASESOR;
    else window.location.href = URL_ASESOR;
  };

  return (
    <div className="relative flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setAbierto((v) => !v);
            setHechos([]);
          }}
          className="contorno flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium transition-colors"
        >
          Pegar del asesor
        </button>
        <button
          type="button"
          onClick={abrir}
          className="group relative flex h-9 items-center gap-2 overflow-hidden rounded-lg border border-[rgba(194,24,58,.5)] bg-[rgba(179,18,42,.14)] px-3.5 text-[13px] font-semibold text-marfil transition-colors hover:bg-[rgba(179,18,42,.25)]"
          title={ambito === "entreno" ? "Pregúntame por tu entreno" : "Pregúntame por tu alimentación"}
        >
          <span className="latido h-1.5 w-1.5 bg-rubi-brillo" />
          Asesor
          <span className="reflejo" aria-hidden />
        </button>
      </div>
      {estado && <p className="text-[12px] text-texto-2">{estado}</p>}
      {respaldo && (
        <textarea readOnly value={respaldo} onFocus={(e) => e.target.select()} className="ventana h-16 w-72 rounded-lg p-2 text-[11px]" aria-label="Datos para copiar" />
      )}
      {abierto && (
        <div className="caja entrada absolute right-0 top-11 z-20 w-[min(380px,calc(100vw-32px))] p-4 text-left shadow-[0_24px_60px_rgba(0,0,0,.6)]">
          <p className="text-[13px] font-medium text-marfil">Pega lo que copiaste del asesor</p>
          <textarea
            autoFocus
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="CUADERNO-ACCION …"
            className="ventana mt-2 h-20 w-full resize-none rounded-lg p-2.5 text-[16px] sm:text-[13px]"
            aria-label="Propuesta del asesor"
          />
          {texto.trim() && !acciones.length && <p className="mt-2 text-[12px] text-rubi-texto">No encuentro ninguna propuesta en ese texto.</p>}
          {acciones.length > 0 && (
            <>
              <ul className="mt-2 space-y-1 text-[12px] text-acero-claro">
                {acciones.map((a, i) => (
                  <li key={i}>• {describir(a)}</li>
                ))}
              </ul>
              <button
                type="button"
                className="acero mt-3 h-9 w-full rounded-lg text-[13px]"
                onClick={async () => {
                  const r: string[] = [];
                  for (const a of acciones) r.push(await aplicarAccion(db(), a));
                  setHechos(r);
                  setTexto("");
                }}
              >
                Aplicar {acciones.length > 1 ? `las ${acciones.length}` : ""}
              </button>
            </>
          )}
          {hechos.map((h, i) => (
            <p key={i} className="mt-2 text-[12px] text-marfil">
              ✓ {h}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
