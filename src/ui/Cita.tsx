"use client";

import { useId, useState } from "react";
import type { Fuente } from "@/semillas/fuentes";

/** Icono de información que despliega la cita (autor, año, revista y DOI). */
export function Cita({ fuente }: { fuente: Fuente }) {
  const [abierta, setAbierta] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-block align-middle">
      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        aria-controls={id}
        aria-label="Ver la fuente"
        className="cifras -m-3 inline-flex h-11 w-11 items-center justify-center"
      >
        <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full border border-acero text-[13px] italic leading-none text-acero-claro">
          i
        </span>
      </button>
      {abierta && (
        <span
          id={id}
          role="note"
          className="caja absolute right-0 z-20 mt-1 block w-[min(18rem,80vw)] p-4 text-left text-[13px] leading-snug text-acero-claro"
        >
          <span className="versalitas block text-[11px] text-texto-2">{fuente.tipo}</span>
          <span className="mt-1 block text-marfil">{fuente.respalda}</span>
          <span className="mt-2 block border-t border-acero-sombra/50 pt-2">{fuente.autores} ({fuente.anio})</span>
          <span className="mt-1 block">{fuente.titulo}</span>
          <span className="mt-1 block italic text-texto-2">{fuente.revista}</span>
          <a
            href={`https://doi.org/${fuente.doi}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block break-all text-marfil underline decoration-acero underline-offset-4"
          >
            doi:{fuente.doi}
          </a>
        </span>
      )}
    </span>
  );
}
