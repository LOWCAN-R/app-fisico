import type { ReactNode } from "react";

export function Tarjeta({
  titulo,
  extra,
  children,
  className = "",
}: {
  titulo?: string;
  extra?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`caja p-5 ${className}`}>
      {(titulo || extra) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {titulo && <h2 className="versalitas text-[15px] text-acero-claro">{titulo}</h2>}
          {extra}
        </header>
      )}
      {children}
    </section>
  );
}
