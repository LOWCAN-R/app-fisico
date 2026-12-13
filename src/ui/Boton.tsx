import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "acero" | "contorno" };

export function Boton({ variante = "acero", className = "", ...resto }: Props) {
  return (
    <button
      {...resto}
      className={`${variante} versalitas mecanico min-h-11 rounded-full px-6 text-[15px] transition-[filter,transform] active:scale-[0.98] disabled:opacity-50 ${className}`}
    />
  );
}
