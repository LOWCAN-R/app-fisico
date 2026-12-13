import { decimal } from "./formato";

/** El peso del día en una ventana de fecha, como la del reloj. */
export function VentanaFecha({ valor, unidad = "kg", etiqueta }: { valor: number; unidad?: string; etiqueta?: string }) {
  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      {etiqueta && <span className="versalitas text-[12px] text-texto-2">{etiqueta}</span>}
      <span className="ventana cifras inline-flex items-baseline gap-1 px-2.5 py-0.5 text-[26px] font-medium leading-tight">
        {decimal(valor)}
        <span className="text-[14px] font-normal">{unidad}</span>
      </span>
    </div>
  );
}
