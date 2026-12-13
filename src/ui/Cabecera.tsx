import Link from "next/link";
import type { ReactNode } from "react";

export function Cabecera({ antetitulo, titulo, volver, extra }: { antetitulo?: string; titulo: string; volver?: string; extra?: ReactNode }) {
  return (
    <header className="banda col-span-full mb-1 flex flex-wrap items-end justify-between gap-3">
      <div>
        {volver ? (
          <Link href={volver} className="-ml-1 inline-flex min-h-8 items-center gap-1 px-1 text-[12px] text-texto-2 transition-colors hover:text-marfil">
            <span aria-hidden>←</span> {antetitulo ?? "Volver"}
          </Link>
        ) : (
          antetitulo && <p className="mb-1.5 text-[12px] text-texto-2">{antetitulo}</p>
        )}
        <h1 className="cifras text-[26px] font-semibold leading-tight tracking-[-0.025em] text-marfil sm:text-[28px]">{titulo}</h1>
      </div>
      {extra}
    </header>
  );
}

/** Contenedor de página: una columna en móvil, dos en ordenador. */
export function Pagina({ children, ancha = false }: { children: ReactNode; ancha?: boolean }) {
  return (
    <main
      className={`cascada mx-auto grid max-w-[1280px] items-start gap-4 px-[clamp(16px,3vw,32px)] pb-24 pt-8 ${
        ancha ? "" : "lg:grid-cols-2"
      }`}
    >
      {children}
    </main>
  );
}

export function Fila({ children, href }: { children: ReactNode; href?: string }) {
  const cls = "flex min-h-12 items-center justify-between gap-3 border-b border-[var(--ln)] py-2 last:border-0";
  return href ? (
    <Link href={href} className={`${cls} transition-colors hover:text-marfil`}>
      {children}
    </Link>
  ) : (
    <div className={cls}>{children}</div>
  );
}
