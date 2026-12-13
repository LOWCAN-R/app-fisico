"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const SECCIONES = [
  { href: "/", nombre: "Inicio" },
  { href: "/entreno", nombre: "Entreno" },
  { href: "/nutricion", nombre: "Nutrición" },
  { href: "/progreso", nombre: "Progreso" },
];

/** Barra inferior: acero satinado, índice rubí sobre la sección activa. */
export function BarraNav() {
  const ruta = usePathname();
  // En la sesión en curso la barra se oculta para no tocarla sin querer.
  if (ruta.startsWith("/entreno/sesion")) return null;
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-acero-sombra/60 bg-[#0E0D0C]/92 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {SECCIONES.map((s) => {
          const activa = s.href === "/" ? ruta === "/" : ruta.startsWith(s.href);
          return (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={activa ? "page" : undefined}
                className={`versalitas flex min-h-14 flex-col items-center justify-center gap-1.5 text-[13px] ${
                  activa ? "text-marfil" : "text-texto-2"
                }`}
              >
                <span aria-hidden className={`baguette ${activa ? "" : "opacity-0"}`} style={{ height: 10, width: 4 }} />
                {s.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
