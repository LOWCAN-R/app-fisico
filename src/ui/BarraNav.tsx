"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";

const SECCIONES = [
  { href: "/", nombre: "Resumen" },
  { href: "/entreno/", nombre: "Entreno" },
  { href: "/nutricion/", nombre: "Nutrición" },
  { href: "/progreso/", nombre: "Progreso" },
];

const icono = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "aria-hidden": true } as const;

/** Barra superior: marca, buscador, accesos rápidos y pestañas con subrayado animado. */
export function BarraNav() {
  const ruta = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const nav = useRef<HTMLElement>(null);
  const [marca, setMarca] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const medir = () => {
      const el = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
      setMarca(el ? { x: el.offsetLeft, w: el.offsetWidth } : { x: 0, w: 0 });
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [ruta]);
  // En la sesión en curso la barra se oculta para no tocarla sin querer.
  if (ruta.startsWith("/entreno/sesion")) return null;
  const activa = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href.replace(/\/$/, "")));

  return (
    <header
      className="sticky top-0 z-30 border-b border-[var(--ln)] bg-[#0C0B0A]/82 backdrop-blur-md"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-[clamp(16px,3vw,32px)] sm:gap-6">
        <Link href="/" className="flex flex-none items-center gap-2.5 text-marfil" aria-label="Cuaderno, inicio">
          <span aria-hidden className="grid h-7 w-7 place-items-center rounded-lg border border-[var(--ln2)] bg-gradient-to-b from-[#24211E] to-[#141210]">
            <span className="baguette" style={{ width: 3, height: 12 }} />
          </span>
          <span className="hidden text-[15px] font-semibold tracking-[-0.01em] sm:inline">Cuaderno</span>
        </Link>

        <form
          role="search"
          className="flex h-[38px] min-w-0 max-w-[560px] flex-1 items-center gap-2.5 rounded-[9px] border border-[var(--ln)] bg-[var(--s1)] px-3 transition-colors focus-within:border-acero-claro/40"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/nutricion/anadir/?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <svg {...icono} width={16} height={16} strokeWidth={1.8} className="flex-none text-acero">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar alimentos"
            aria-label="Buscar alimentos"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-marfil outline-none placeholder:text-[#6F6A63] sm:text-[14px]"
          />
        </form>

        <div className="ml-auto flex flex-none items-center gap-2">
          <Link
            href="/progreso/"
            className="contorno hidden h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] transition-colors md:flex"
          >
            <svg {...icono} strokeWidth={1.8}>
              <path d="M4 19h16M7 15l3-4 3 2 4-6" />
            </svg>
            Registrar peso
          </Link>
          <Link href="/nutricion/anadir/" className="acero flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] transition-colors">
            <svg {...icono} strokeWidth={2.2}>
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span className="hidden sm:inline">Añadir comida</span>
            <span className="sm:hidden">Comida</span>
          </Link>
          <Link
            href="/ajustes/"
            aria-label="Ajustes"
            className="ml-1 hidden h-8 w-8 place-items-center rounded-full border border-[var(--ln2)] bg-[#22201D] text-[12px] font-semibold sm:grid"
          >
            Á
          </Link>
        </div>
      </div>

      <nav ref={nav} aria-label="Secciones" className="sin-barra relative mx-auto flex max-w-[1280px] gap-6 overflow-x-auto overflow-y-hidden px-[clamp(16px,3vw,32px)]">
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-marfil via-rubi-texto to-rubi-brillo shadow-[0_0_12px_rgba(194,24,58,.7)] transition-[translate,width,opacity] duration-500 [transition-timing-function:cubic-bezier(.3,1.3,.4,1)]"
          style={{ translate: `${marca.x}px 0`, width: marca.w, opacity: marca.w ? 1 : 0 }}
        />
        {SECCIONES.map((s) => {
          const on = activa(s.href);
          return (
            <Link
              key={s.href}
              href={s.href}
              aria-current={on ? "page" : undefined}
              className={`relative flex h-11 flex-none items-center text-[13px] font-medium transition-colors hover:text-marfil ${on ? "text-marfil" : "text-acero"}`}
            >
              {s.nombre}
            </Link>
          );
        })}
        <Link
          href="/ajustes/"
          aria-current={ruta.startsWith("/ajustes") ? "page" : undefined}
          className={`relative flex h-11 flex-none items-center text-[13px] font-medium sm:hidden ${ruta.startsWith("/ajustes") ? "text-marfil" : "text-acero"}`}
        >
          Ajustes
        </Link>
      </nav>
    </header>
  );
}
