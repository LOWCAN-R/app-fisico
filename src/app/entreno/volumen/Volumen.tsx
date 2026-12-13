"use client";

import { claveDia, inicioSemana, sumarDias } from "@/dominio/fechas";
import { estadoVolumen, volumenPorMusculo } from "@/dominio/progresion";
import { useConsulta } from "@/datos/useDb";
import { NOMBRE_MUSCULO, type Musculo } from "@/semillas/ejercicios";
import { fuente } from "@/semillas/fuentes";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { Cita } from "@/ui/Cita";
import { decimal } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";

const TOPE = 24; // ancho de la escala

export function Volumen() {
  const lunes = inicioSemana(claveDia());
  const datos = useConsulta(async (b) => {
    const series = await b.series.where("fecha").between(lunes, sumarDias(lunes, 6), true, true).toArray();
    const ejercicios = Object.fromEntries((await b.ejercicios.toArray()).map((e) => [e.id, e]));
    return volumenPorMusculo(series, ejercicios);
  }, [lunes]);
  if (!datos) return <Pagina>{null}</Pagina>;

  const musculos = Object.keys(NOMBRE_MUSCULO) as Musculo[];
  return (
    <Pagina>
      <Cabecera antetitulo="Entreno" volver="/entreno/" titulo="Volumen" />
      <Tarjeta titulo="Series efectivas esta semana" extra={<Cita fuente={fuente("schoenfeld2017")} />}>
        <p className="mb-4 text-[14px] text-texto-2">
          Objetivo: 10-20 series por músculo, empezando por la parte baja. Cuenta 1 el músculo principal y 0,5 los secundarios.
        </p>
        <ul className="space-y-3">
          {musculos.map((m) => {
            const n = datos[m] ?? 0;
            const estado = estadoVolumen(n);
            return (
              <li key={m}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[15px] text-acero-claro">{NOMBRE_MUSCULO[m]}</span>
                  <span className="cifras text-[18px] text-marfil">{decimal(n).replace(",0", "")}</span>
                </div>
                <div className="relative mt-1 h-2 rounded-full bg-[rgba(255,255,255,.06)]" role="img" aria-label={`${n} series, ${estado.replace("-", " ")}`}>
                  {/* banda 10-20 */}
                  <span
                    className="absolute inset-y-0 border-x border-acero-sombra bg-white/5"
                    style={{ left: `${(10 / TOPE) * 100}%`, width: `${(10 / TOPE) * 100}%` }}
                  />
                  <span
                    className={`mecanico absolute inset-y-0 left-0 rounded-full transition-[width] ${estado === "en-rango" ? "bg-rubi-brillo" : "bg-acero"}`}
                    style={{ width: `${Math.min(n / TOPE, 1) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </Tarjeta>
    </Pagina>
  );
}
