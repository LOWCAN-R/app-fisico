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
    <section className={`caja p-5 sm:p-6 ${className}`}>
      {(titulo || extra) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {titulo && <h2 className="text-[13px] font-medium text-texto-2">{titulo}</h2>}
          {extra}
        </header>
      )}
      {children}
    </section>
  );
}
