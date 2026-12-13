import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: "acero" | "contorno" };

export function Boton({ variante = "acero", className = "", ...resto }: Props) {
  return (
    <button
      {...resto}
      className={`${variante} mecanico min-h-10 rounded-lg px-5 text-[14px] font-medium transition-[background,transform] active:scale-[0.98] disabled:opacity-50 ${className}`}
    />
  );
}
