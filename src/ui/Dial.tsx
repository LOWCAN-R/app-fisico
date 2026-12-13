"use client";

import { useEffect, useId, useState } from "react";
import { decimal, entero } from "./formato";

const C = 150; // centro del dial (viewBox 300 × 300)

/** Ángulo de la aguja: una vuelta completa = objetivo cumplido. Tope en 1,25 vueltas. */
export function anguloAguja(valor: number, objetivo: number) {
  if (objetivo <= 0) return 0;
  return Math.min(Math.max(valor / objetivo, 0), 1.25) * 360;
}

function polar(r: number, grados: number) {
  const rad = ((grados - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
}

type Props = {
  kcal: number;
  kcalObjetivo: number;
  proteina: number;
  proteinaObjetivo: number;
  peso?: number;
};

/**
 * Dial principal: aguja de acero = kcal del día; segundera rubí = proteína.
 * Bisel con un anillo de baguettes rubí. Al tocar, muestra las cifras exactas.
 */
export function Dial({ kcal, kcalObjetivo, proteina, proteinaObjetivo, peso }: Props) {
  const id = useId().replace(/:/g, "");
  const [abierto, setAbierto] = useState(false);
  const [montado, setMontado] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setMontado(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const aKcal = montado ? anguloAguja(kcal, kcalObjetivo) : 0;
  const aProt = montado ? anguloAguja(proteina, proteinaObjetivo) : 0;
  const kcalOk = kcal >= kcalObjetivo;
  const protOk = proteina >= proteinaObjetivo;

  const resumen = `Calorías ${entero(kcal)} de ${entero(kcalObjetivo)}. Proteína ${entero(proteina)} de ${entero(proteinaObjetivo)} gramos.`;

  return (
    <button
      type="button"
      onClick={() => setAbierto((v) => !v)}
      aria-pressed={abierto}
      aria-label={`${resumen} Toca para ${abierto ? "ocultar" : "ver"} las cifras.`}
      className="relative mx-auto block aspect-square w-full max-w-[340px] rounded-full"
    >
      <svg viewBox="0 0 300 300" className="h-full w-full" aria-hidden>
        <defs>
          <radialGradient id={`esfera-${id}`} cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#3A332D" />
            <stop offset="60%" stopColor="#211E1C" />
            <stop offset="100%" stopColor="#121111" />
          </radialGradient>
          <pattern id={`lineas-${id}`} width="4" height="4" patternUnits="userSpaceOnUse">
            <rect width="4" height="0.5" fill="rgba(255,255,255,0.045)" />
            <rect y="0.5" width="4" height="0.5" fill="rgba(0,0,0,0.4)" />
          </pattern>
          <linearGradient id={`acero-${id}`} x1="0" x2="1">
            <stop offset="0%" stopColor="#8F8A83" />
            <stop offset="45%" stopColor="#E4DFD7" />
            <stop offset="55%" stopColor="#CCC6BD" />
            <stop offset="100%" stopColor="#6B6864" />
          </linearGradient>
          <linearGradient id={`rubi-${id}`} x1="0" x2="1">
            <stop offset="0%" stopColor="#701F32" />
            <stop offset="45%" stopColor="#C2183A" />
            <stop offset="100%" stopColor="#701F32" />
          </linearGradient>
          <linearGradient id={`caja-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D9D4CC" />
            <stop offset="50%" stopColor="#6B6864" />
            <stop offset="100%" stopColor="#B4AEA6" />
          </linearGradient>
        </defs>

        {/* Caja de acero y bisel */}
        <circle cx={C} cy={C} r={148} fill={`url(#caja-${id})`} />
        <circle cx={C} cy={C} r={145.5} fill="#0E0D0C" />
        {Array.from({ length: 60 }, (_, i) => {
          const g = i * 6;
          const p = polar(138, g);
          const grande = i % 5 === 0;
          return (
            <rect
              key={i}
              x={p.x - (grande ? 2 : 1.3)}
              y={p.y - (grande ? 5 : 3.5)}
              width={grande ? 4 : 2.6}
              height={grande ? 10 : 7}
              rx={0.6}
              fill={grande ? `url(#rubi-${id})` : "#701F32"}
              stroke="#CCC6BD"
              strokeOpacity={grande ? 0.6 : 0.3}
              strokeWidth={0.5}
              transform={`rotate(${g} ${p.x} ${p.y})`}
            />
          );
        })}
        <circle cx={C} cy={C} r={130} fill="none" stroke="#9A958E" strokeOpacity={0.7} strokeWidth={1} />

        {/* Esfera fumé con líneas grabadas */}
        <circle cx={C} cy={C} r={129.5} fill={`url(#esfera-${id})`} />
        <circle cx={C} cy={C} r={129.5} fill={`url(#lineas-${id})`} />

        {/* Minutería de acero */}
        {Array.from({ length: 60 }, (_, i) => {
          const a = polar(124, i * 6);
          const b = polar(i % 5 === 0 ? 116 : 120, i * 6);
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#CCC6BD"
              strokeOpacity={i % 5 === 0 ? 0.85 : 0.4}
              strokeWidth={i % 5 === 0 ? 1.2 : 0.7}
            />
          );
        })}

        {/* Índices aplicados: acero, con doble índice rubí a las 12 (el objetivo) */}
        {Array.from({ length: 12 }, (_, i) => {
          if (i === 3) return null; // hueco para la ventana de fecha
          const g = i * 30;
          const p = polar(100, g);
          if (i === 0) {
            return (
              <g key={i}>
                {[-5, 5].map((dx) => (
                  <rect
                    key={dx}
                    x={C + dx - 2.6}
                    y={p.y - 11}
                    width={5.2}
                    height={22}
                    rx={0.8}
                    fill={`url(#rubi-${id})`}
                    stroke="#CCC6BD"
                    strokeWidth={0.9}
                  />
                ))}
              </g>
            );
          }
          return (
            <rect
              key={i}
              x={p.x - 2.4}
              y={p.y - 9}
              width={4.8}
              height={18}
              rx={0.8}
              fill={`url(#acero-${id})`}
              stroke="#4A4643"
              strokeWidth={0.4}
              transform={`rotate(${g} ${p.x} ${p.y})`}
            />
          );
        })}

        {/* Rótulos */}
        <text x={C} y={C - 42} textAnchor="middle" fill="#B5AFA6" fontSize="9" letterSpacing="3">
          KCAL
        </text>
        <text x={C} y={C + 50} textAnchor="middle" fill="#B5AFA6" fontSize="8" letterSpacing="2.5">
          PROTEÍNA
        </text>

        {/* Ventana de fecha a las 3: el peso del día */}
        {peso !== undefined && (
          <g>
            <rect x={C + 72} y={C - 11} width={42} height={22} rx={2} fill="#F2EFEA" stroke="#6B6864" strokeWidth={1.5} />
            <text
              x={C + 93}
              y={C + 5.5}
              textAnchor="middle"
              fill="#0D0C0B"
              fontSize="15"
              fontWeight={500}
              style={{ fontFamily: "var(--font-cifras)", fontVariantNumeric: "lining-nums tabular-nums" }}
            >
              {decimal(peso)}
            </text>
          </g>
        )}

        {/* Aguja de acero: calorías */}
        <g
          className="mecanico"
          style={{
            transform: `rotate(${aKcal}deg)`,
            transformOrigin: `${C}px ${C}px`,
            transitionProperty: "transform",
            transitionDuration: "500ms",
          }}
        >
          <path
            d={`M ${C - 4} ${C + 14} L ${C - 3.2} ${C - 80} L ${C} ${C - 94} L ${C + 3.2} ${C - 80} L ${C + 4} ${C + 14} Z`}
            fill={`url(#acero-${id})`}
            stroke="#3B3836"
            strokeWidth={0.5}
          />
          <rect x={C - 1.2} y={C - 78} width={2.4} height={40} rx={1.2} fill={kcalOk ? "#C2183A" : "#F2EFEA"} opacity={0.9} />
        </g>

        {/* Segundera rubí: proteína */}
        <g
          className="mecanico"
          style={{
            transform: `rotate(${aProt}deg)`,
            transformOrigin: `${C}px ${C}px`,
            transitionProperty: "transform",
            transitionDuration: "500ms",
          }}
        >
          <line x1={C} y1={C + 26} x2={C} y2={C - 120} stroke="#C2183A" strokeWidth={1.3} />
          <circle cx={C} cy={C + 22} r={4} fill="#9B111E" stroke="#CCC6BD" strokeWidth={0.6} />
          {protOk && <circle cx={C} cy={C - 104} r={2.6} fill="#C2183A" stroke="#F2EFEA" strokeWidth={0.6} />}
        </g>

        {/* Tapa central */}
        <circle cx={C} cy={C} r={6.5} fill={`url(#acero-${id})`} stroke="#3B3836" strokeWidth={0.6} />
        <circle cx={C} cy={C} r={2.2} fill="#9B111E" />
      </svg>

      {/* Cifras exactas al tocar */}
      <span
        className={`mecanico pointer-events-none absolute inset-[17%] flex flex-col border border-acero-sombra items-center justify-center rounded-full bg-[#0E0D0C] transition-opacity ${
          abierto ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden={!abierto}
      >
        <span className="versalitas text-[11px] text-texto-2">Calorías</span>
        <span className="cifras text-[30px] leading-none text-marfil">
          {entero(kcal)}
          <span className="text-[18px] text-texto-2"> / {entero(kcalObjetivo)}</span>
        </span>
        <span className="mx-auto my-2.5 h-px w-10 bg-acero-sombra" />
        <span className="versalitas text-[11px] text-texto-2">Proteína</span>
        <span className="cifras text-[30px] leading-none text-marfil">
          {entero(proteina)}
          <span className="text-[18px] text-texto-2"> / {entero(proteinaObjetivo)} g</span>
        </span>
      </span>
    </button>
  );
}
