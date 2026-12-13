import Link from "next/link";
import { Tarjeta } from "@/ui/Tarjeta";

export default function Inicio() {
  return (
    <main className="mx-auto flex max-w-lg flex-col gap-5 px-4 pt-10">
      <Tarjeta titulo="En construcción">
        <p className="text-acero-claro">
          La pantalla de inicio llegará con Nutrición. Mientras tanto, revisa la{" "}
          <Link href="/muestra" className="text-marfil underline decoration-acero underline-offset-4">
            muestra del sistema de diseño
          </Link>
          .
        </p>
      </Tarjeta>
    </main>
  );
}
