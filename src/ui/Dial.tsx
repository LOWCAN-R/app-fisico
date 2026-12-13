"use client";

import { useId } from "react";
import { entero } from "./formato";

const C = 110; // centro (viewBox 220 × 220)

/** Ángulo de la aguja: una vuelta completa = objetivo cumplido. Tope en 1,25 vueltas. */
export function anguloAguja(valor: number, objetivo: number) {
  if (objetivo <= 0) return 0;
  return Math.min(Math.max(valor / objetivo, 0), 1.25) * 360;
}

type Props = {
  kcal: number;
  kcalObjetivo: number;
  proteina: number;
  proteinaObjetivo: number;
  peso?: number;
  tamaño?: number;
};

const MARCAS = Array.from({ length: 60 }, (_, k) => {
  const a = ((k * 6 - 90) * Math.PI) / 180;
  const grande = k % 5 === 0;
  const r1 = grande ? 100 : 102.5;
  return { x1: C + r1 * Math.cos(a), y1: C + r1 * Math.sin(a), x2: C + 106 * Math.cos(a), y2: C + 106 * Math.sin(a), grande };
});

/**
 * Esfera del día: arco de acero = calorías, arco rubí = proteína.
 * La aguja gira hasta el porcentaje de calorías al cargar.
 */
export function Dial({ kcal, kcalObjetivo, proteina, proteinaObjetivo, tamaño = 220 }: Props) {
  const id = useId().replace(/:/g, "");
  const f1 = Math.min(kcal / Math.max(kcalObjetivo, 1), 1);
  const f2 = Math.min(proteina / Math.max(proteinaObjetivo, 1), 1);
  const C1 = 2 * Math.PI * 90;
  const C2 = 2 * Math.PI * 78;
  const ang = Math.round(anguloAguja(kcal, kcalObjetivo));
  return (
    <svg
      viewBox="0 0 220 220"
      width={tamaño}
      height={tamaño}
      role="img"
      aria-label={`Calorías ${entero(kcal)} de ${entero(kcalObjetivo)}; proteína ${entero(proteina)} de ${entero(proteinaObjetivo)} gramos`}
      className="block flex-none"
    >
      <defs>
        <radialGradient id={`esf${id}`} cx="50%" cy="40%" r="65%">
          <stop offset="0" stopColor="#1F1C19" />
          <stop offset="1" stopColor="#121110" />
        </radialGradient>
        <linearGradient id={`ace${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E8E4DD" />
          <stop offset=".5" stopColor="#A7A29A" />
          <stop offset="1" stopColor="#D9D4CC" />
        </linearGradient>
        <pattern id={`ray${id}`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="rgba(255,255,255,.035)" />
        </pattern>
      </defs>
      <circle cx={C} cy={C} r="108" fill={`url(#esf${id})`} stroke="rgba(255,255,255,.07)" />
      <circle cx={C} cy={C} r="108" fill={`url(#ray${id})`} />
      {MARCAS.map(({ grande, ...m }, i) => (
        <line key={i} {...m} stroke={grande ? "#6E6A64" : "#3A3733"} strokeWidth={grande ? 1.3 : 0.8} />
      ))}
      <circle cx={C} cy={C} r="90" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="4" />
      <circle
        className="arco"
        cx={C}
        cy={C}
        r="90"
        fill="none"
        stroke={`url(#ace${id})`}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={C1}
        strokeDashoffset={C1 * (1 - f1)}
        transform={`rotate(-90 ${C} ${C})`}
        style={{ ["--total" as string]: C1 }}
      />
      <circle cx={C} cy={C} r="78" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="3" />
      <circle
        className="arco"
        cx={C}
        cy={C}
        r="78"
        fill="none"
        stroke="#B3122A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={C2}
        strokeDashoffset={C2 * (1 - f2)}
        transform={`rotate(-90 ${C} ${C})`}
        style={{ ["--total" as string]: C2, animationDelay: ".15s" }}
      />
      <g transform={`rotate(${ang} ${C} ${C})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`${-ang} ${C} ${C}`}
            to={`0 ${C} ${C}`}
            dur="1.4s"
            calcMode="spline"
            keySplines=".3 .7 .2 1"
            keyTimes="0;1"
            fill="freeze"
          />
          <line x1={C} y1={C + 12} x2={C} y2="34" stroke="#EDEAE4" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      </g>
      <circle cx={C} cy={C} r="3.2" fill="#D9D4CC" />
    </svg>
  );
}
