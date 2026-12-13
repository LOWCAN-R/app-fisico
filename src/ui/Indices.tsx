/** Índice baguette: rubí con filo de acero. */
export function Baguette({ encendido = true, alto = 18 }: { encendido?: boolean; alto?: number }) {
  return (
    <span
      aria-hidden
      className="baguette mecanico transition-[background]"
      data-estado={encendido ? "encendido" : "apagado"}
      style={{ height: alto }}
    />
  );
}

const DIAS = ["L", "M", "X", "J", "V", "S", "D"];

/**
 * Semana de lunes a domingo con índices.
 * hechos: días completados (0 = lunes). hoy: índice del día actual.
 */
export function SemanaIndices({ hechos, hoy, plan }: { hechos: number[]; hoy: number; plan: number[] }) {
  return (
    <ol className="grid grid-cols-7 gap-1" aria-label="Semana">
      {DIAS.map((d, i) => {
        const hecho = hechos.includes(i);
        const toca = plan.includes(i);
        return (
          <li key={d} className="flex flex-col items-center gap-2">
            <Baguette encendido={hecho} alto={toca ? 22 : 10} />
            <span
              className={`cifras text-[17px] ${i === hoy ? "text-marfil" : "text-texto-2"}`}
              aria-label={`${d}${hecho ? ", hecho" : toca ? ", toca entrenar" : ""}${i === hoy ? ", hoy" : ""}`}
            >
              {d}
            </span>
            <span aria-hidden className={`h-px w-4 ${i === hoy ? "bg-acero-claro" : "bg-transparent"}`} />
          </li>
        );
      })}
    </ol>
  );
}

/** Progreso de series: una baguette por serie, la actual más alta. */
export function SeriesIndices({ total, hechas }: { total: number; hechas: number }) {
  return (
    <div className="flex items-end gap-2" role="img" aria-label={`Serie ${Math.min(hechas + 1, total)} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <Baguette key={i} encendido={i <= hechas} alto={i === hechas ? 24 : 16} />
      ))}
    </div>
  );
}
