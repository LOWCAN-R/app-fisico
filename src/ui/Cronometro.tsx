"use client";

import { useEffect, useRef, useState } from "react";
import { Boton } from "./Boton";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, "0")}`;

/** Cronómetro de descanso: esfera pequeña con aguja rubí que recorre el tiempo. */
export function Cronometro({ segundos }: { segundos: number }) {
  const [restante, setRestante] = useState(segundos);
  const [enMarcha, setEnMarcha] = useState(false);
  const fin = useRef<number | null>(null);

  useEffect(() => {
    if (!enMarcha) return;
    const t = setInterval(() => {
      const r = Math.max(0, ((fin.current ?? 0) - Date.now()) / 1000);
      setRestante(r);
      if (r <= 0) {
        setEnMarcha(false);
        navigator.vibrate?.([200, 100, 200]);
      }
    }, 250);
    return () => clearInterval(t);
  }, [enMarcha]);

  const arrancar = () => {
    const desde = restante <= 0 ? segundos : restante;
    fin.current = Date.now() + desde * 1000;
    setRestante(desde);
    setEnMarcha(true);
  };

  const angulo = ((segundos - restante) / segundos) * 360;

  return (
    <div className="flex items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0" role="img" aria-label={`Descanso: quedan ${fmt(restante)}`}>
        <circle cx="60" cy="60" r="58" fill="#0E0D0C" stroke="#9A958E" strokeOpacity=".7" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="60"
            y1="6"
            x2="60"
            y2={i % 3 === 0 ? 15 : 11}
            stroke="#CCC6BD"
            strokeOpacity={i % 3 === 0 ? 0.9 : 0.45}
            transform={`rotate(${i * 30} 60 60)`}
          />
        ))}
        <g style={{ transform: `rotate(${angulo}deg)`, transformOrigin: "60px 60px", transition: "transform 250ms linear" }}>
          <line x1="60" y1="70" x2="60" y2="10" stroke="#C2183A" strokeWidth="1.4" />
          <circle cx="60" cy="66" r="2.8" fill="#9B111E" stroke="#CCC6BD" strokeWidth=".5" />
        </g>
        <circle cx="60" cy="60" r="3.5" fill="#CCC6BD" />
      </svg>
      <div className="flex flex-col gap-3">
        <span className="cifras text-[44px] leading-none text-marfil" aria-live="polite">
          {fmt(restante)}
        </span>
        <div className="flex gap-2">
          {enMarcha ? (
            <Boton variante="contorno" onClick={() => setEnMarcha(false)}>
              Pausa
            </Boton>
          ) : (
            <Boton onClick={arrancar}>{restante <= 0 || restante === segundos ? "Empezar" : "Seguir"}</Boton>
          )}
          <Boton
            variante="contorno"
            onClick={() => {
              setEnMarcha(false);
              setRestante(segundos);
            }}
          >
            Reiniciar
          </Boton>
        </div>
      </div>
    </div>
  );
}
