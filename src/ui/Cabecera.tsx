import Link from "next/link";
import type { ReactNode } from "react";

export function Cabecera({ antetitulo, titulo, volver, extra }: { antetitulo?: string; titulo: string; volver?: string; extra?: ReactNode }) {
  return (
    <header className="flex items-end justify-between gap-3 px-1">
      <div>
        {volver ? (
          <Link href={volver} className="versalitas -ml-1 inline-flex min-h-8 items-center px-1 text-[12px] text-texto-2">
            ‹ {antetitulo ?? "Volver"}
          </Link>
        ) : (
          antetitulo && <p className="versalitas text-[12px] text-texto-2">{antetitulo}</p>
        )}
        <h1 className="versalitas text-[22px] text-marfil">{titulo}</h1>
      </div>
      {extra}
    </header>
  );
}

export function Pagina({ children }: { children: ReactNode }) {
  return <main className="mx-auto flex max-w-lg flex-col gap-5 px-4 pb-32 pt-8">{children}</main>;
}

export function Fila({ children, href }: { children: ReactNode; href?: string }) {
  const cls = "flex min-h-12 items-center justify-between gap-3 border-b border-acero-sombra/40 py-2 last:border-0";
  return href ? (
    <Link href={href} className={cls}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}
