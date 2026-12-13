"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const ORDEN = ["/", "/entreno", "/nutricion", "/progreso", "/ajustes"];
const indice = (ruta: string) => {
  if (ruta === "/") return 0;
  const i = ORDEN.findIndex((r, k) => k > 0 && ruta.startsWith(r));
  return i < 0 ? 0 : i + (ruta.split("/").filter(Boolean).length > 1 ? 0.5 : 0);
};
let anterior = -1;

/**
 * Se monta de nuevo en cada navegación. Una cortina oscura con filo rubí
 * barre la pantalla en el sentido de la pestaña y la página entra deslizándose.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();
  const [dir] = useState(() => {
    const i = indice(ruta);
    return anterior < 0 ? 0 : i >= anterior ? 1 : -1;
  });
  useEffect(() => {
    anterior = indice(ruta);
  }, [ruta]);
  const sinCabecera = ruta.startsWith("/entreno/sesion");
  return (
    <>
      {dir !== 0 && (
        <div
          aria-hidden
          className={`cortina ${dir < 0 ? "cortina-izq" : ""}`}
          style={{ top: sinCabecera ? 0 : "calc(108px + env(safe-area-inset-top))" }}
        />
      )}
      <div className={dir === 0 ? "cambio-inicial" : dir < 0 ? "cambio-pagina desde-izq" : "cambio-pagina"}>{children}</div>
    </>
  );
}
