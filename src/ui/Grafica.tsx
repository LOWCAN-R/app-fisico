"use client";

import { useEffect, useRef, useState } from "react";
import { decimal } from "./formato";

type Punto = { x: string; y: number };

/**
 * Gráfica de línea sobria: acero para la serie, rubí para el último punto.
 * Opcional: una línea de referencia (objetivo) en acero discontinuo.
 */
export function Grafica({
  puntos,
  referencia,
  unidad = "",
  alto = 180,
  etiqueta,
}: {
  puntos: Punto[];
  referencia?: Punto[];
  unidad?: string;
  alto?: number;
  etiqueta: string;
}) {
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(320);
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAncho(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (puntos.length === 0) {
    return <p className="py-6 text-center text-[14px] text-texto-2">Aún no hay datos.</p>;
  }

  const todos = [...puntos, ...(referencia ?? [])];
  const xs = [...new Set(todos.map((p) => p.x))].sort();
  const ys = todos.map((p) => p.y);
  let min = Math.min(...ys);
  let max = Math.max(...ys);
  if (max - min < 1) {
    min -= 1;
    max += 1;
  }
  const pad = (max - min) * 0.12;
  min -= pad;
  max += pad;
  const m = { izq: 40, der: 14, arr: 12, aba: 24 };
  const w = ancho - m.izq - m.der;
  const h = alto - m.arr - m.aba;
  const px = (x: string) => m.izq + (xs.length === 1 ? w / 2 : (xs.indexOf(x) / (xs.length - 1)) * w);
  const py = (y: number) => m.arr + (1 - (y - min) / (max - min)) * h;
  const ruta = (ps: Punto[]) => ps.map((p, i) => `${i ? "L" : "M"}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join("");
  const ticks = [min + pad, (min + max) / 2, max - pad];
  const ultimo = puntos[puntos.length - 1];
  const fecha = (x: string) => `${Number(x.slice(8, 10))}/${Number(x.slice(5, 7))}`;

  return (
    <div ref={caja} className="w-full">
      <svg width={ancho} height={alto} role="img" aria-label={`${etiqueta}. Último valor: ${decimal(ultimo.y)} ${unidad}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.izq} x2={ancho - m.der} y1={py(t)} y2={py(t)} stroke="#6B6864" strokeOpacity={0.35} />
            <text x={m.izq - 6} y={py(t) + 4} textAnchor="end" fontSize="12" fill="#B5AFA6" className="cifras">
              {decimal(t)}
            </text>
          </g>
        ))}
        <text x={m.izq} y={alto - 6} fontSize="12" fill="#B5AFA6" className="cifras">
          {fecha(xs[0])}
        </text>
        <text x={ancho - m.der} y={alto - 6} fontSize="12" fill="#B5AFA6" textAnchor="end" className="cifras">
          {fecha(xs[xs.length - 1])}
        </text>
        {referencia && referencia.length > 1 && (
          <path d={ruta(referencia)} fill="none" stroke="#9A958E" strokeWidth={1} strokeDasharray="4 4" />
        )}
        <path d={ruta(puntos)} fill="none" stroke="#CCC6BD" strokeWidth={1.6} strokeLinejoin="round" />
        {puntos.length <= 40 &&
          puntos.map((p) => <circle key={p.x} cx={px(p.x)} cy={py(p.y)} r={2} fill="#CCC6BD" />)}
        <circle cx={px(ultimo.x)} cy={py(ultimo.y)} r={4.5} fill="#9B111E" stroke="#F2EFEA" strokeWidth={1} />
      </svg>
    </div>
  );
}
