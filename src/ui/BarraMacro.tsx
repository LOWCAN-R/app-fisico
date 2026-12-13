import { entero } from "./formato";

/** Barra de progreso de un macro: acero; índice rubí cuando se cumple el objetivo. */
export function BarraMacro({ nombre, valor, objetivo, unidad = "g" }: { nombre: string; valor: number; objetivo: number; unidad?: string }) {
  const pct = objetivo > 0 ? Math.min(valor / objetivo, 1.2) : 0;
  const ok = valor >= objetivo * 0.95;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="flex items-center gap-2 text-[13px] text-texto-2">
          {ok && <span className="baguette" style={{ height: 12, width: 4 }} aria-hidden />}
          {nombre}
        </span>
        <span className="cifras text-[14px] font-medium text-marfil">
          {entero(valor)} <span className="font-normal text-acero">/ {entero(objetivo)} {unidad}</span>
        </span>
      </div>
      <div
        className="relative mt-2 h-1 overflow-hidden rounded-full bg-[rgba(255,255,255,.06)]"
        role="progressbar"
        aria-label={nombre}
        aria-valuenow={Math.round(valor)}
        aria-valuemax={Math.round(objetivo)}
      >
        <span
          className={`llenar absolute inset-y-0 left-0 rounded-full transition-[width] duration-700 ${ok || nombre === "Proteína" ? "bg-rubi-brillo" : "bg-gradient-to-r from-acero to-acero-claro"}`}
          style={{ width: `${(pct / 1.2) * 100}%` }}
        />
        <span className="absolute inset-y-0 w-px bg-[rgba(237,234,228,.35)]" style={{ left: `${(1 / 1.2) * 100}%` }} />
      </div>
    </div>
  );
}
