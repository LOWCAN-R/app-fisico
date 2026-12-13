import { entero } from "./formato";

/** Barra de progreso de un macro: acero; índice rubí cuando se cumple el objetivo. */
export function BarraMacro({ nombre, valor, objetivo, unidad = "g" }: { nombre: string; valor: number; objetivo: number; unidad?: string }) {
  const pct = objetivo > 0 ? Math.min(valor / objetivo, 1.2) : 0;
  const ok = valor >= objetivo * 0.95;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-2 text-[14px] text-acero-claro">
          {ok && <span className="baguette" style={{ height: 12, width: 4 }} aria-hidden />}
          {nombre}
        </span>
        <span className="cifras text-[17px] text-marfil">
          {entero(valor)} <span className="text-texto-2">/ {entero(objetivo)} {unidad}</span>
        </span>
      </div>
      <div
        className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-black/45"
        role="progressbar"
        aria-label={nombre}
        aria-valuenow={Math.round(valor)}
        aria-valuemax={Math.round(objetivo)}
      >
        <span
          className={`mecanico absolute inset-y-0 left-0 rounded-full transition-[width] ${ok ? "bg-[#9B111E]" : "bg-acero-claro"}`}
          style={{ width: `${(pct / 1.2) * 100}%` }}
        />
        <span className="absolute inset-y-0 w-px bg-marfil/70" style={{ left: `${(1 / 1.2) * 100}%` }} />
      </div>
    </div>
  );
}
