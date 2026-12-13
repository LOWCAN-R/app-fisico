"use client";

import { useSearchParams } from "next/navigation";
import { mejorE1rm } from "@/dominio/progresion";
import { useConsulta } from "@/datos/useDb";
import { NOMBRE_MUSCULO, type Musculo } from "@/semillas/ejercicios";
import { Cabecera, Fila, Pagina } from "@/ui/Cabecera";
import { Grafica } from "@/ui/Grafica";
import { decimal } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";

export function Biblioteca() {
  const id = useSearchParams().get("id");
  return id ? <Ficha id={id} /> : <Lista />;
}

function Lista() {
  const ejercicios = useConsulta((b) => b.ejercicios.toArray());
  if (!ejercicios) return <Pagina>{null}</Pagina>;
  const grupos = Object.keys(NOMBRE_MUSCULO) as Musculo[];
  return (
    <Pagina>
      <Cabecera antetitulo="Entreno" volver="/entreno/" titulo="Biblioteca" />
      {grupos.map((m) => {
        const l = ejercicios.filter((e) => e.principal === m).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
        if (!l.length) return null;
        return (
          <Tarjeta key={m} titulo={NOMBRE_MUSCULO[m]}>
            {l.map((e) => (
              <Fila key={e.id} href={`/entreno/ejercicios/?id=${e.id}`}>
                <span className="text-acero-claro">{e.nombre}</span>
                <span className="text-[13px] text-texto-2">{e.tipo === "compuesto" ? "Compuesto" : "Aislamiento"} ›</span>
              </Fila>
            ))}
          </Tarjeta>
        );
      })}
    </Pagina>
  );
}

function Ficha({ id }: { id: string }) {
  const datos = useConsulta(
    async (b) => {
      const e = await b.ejercicios.get(id);
      const series = await b.series.where("ejercicioId").equals(id).toArray();
      const alternativas = e ? await b.ejercicios.bulkGet(e.alternativas) : [];
      return { e, series, alternativas };
    },
    [id],
  );
  if (!datos) return <Pagina>{null}</Pagina>;
  const { e, series, alternativas } = datos;
  if (!e)
    return (
      <Pagina>
        <Cabecera antetitulo="Biblioteca" volver="/entreno/ejercicios/" titulo="No encontrado" />
      </Pagina>
    );

  // Mejor e1RM por día
  const porFecha = new Map<string, typeof series>();
  for (const s of series) porFecha.set(s.fecha, [...(porFecha.get(s.fecha) ?? []), s]);
  const puntos = [...porFecha.entries()]
    .map(([x, ss]) => ({ x, y: mejorE1rm(ss) }))
    .filter((p): p is { x: string; y: number } => p.y !== null)
    .sort((a, b) => a.x.localeCompare(b.x));
  const record = puntos.reduce((m, p) => Math.max(m, p.y), 0);

  return (
    <Pagina>
      <Cabecera antetitulo="Biblioteca" volver="/entreno/ejercicios/" titulo={e.nombre} />

      <Tarjeta titulo="Músculos">
        <p className="text-[16px] text-marfil">{NOMBRE_MUSCULO[e.principal]}</p>
        {e.secundarios.length > 0 && (
          <p className="mt-1 text-[14px] text-texto-2">También: {e.secundarios.map((m) => NOMBRE_MUSCULO[m]).join(", ")}</p>
        )}
        <p className="mt-2 text-[14px] text-texto-2">
          {e.tipo === "compuesto" ? "Compuesto · descanso de 2-3 min" : "Aislamiento · descanso de 1-2 min"}
        </p>
      </Tarjeta>

      <Tarjeta titulo="Errores comunes">
        <ul className="list-disc space-y-1.5 pl-5 text-[15px] text-acero-claro">
          {e.errores.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta titulo="Alternativas">
        {alternativas.map(
          (a) =>
            a && (
              <Fila key={a.id} href={`/entreno/ejercicios/?id=${a.id}`}>
                <span className="text-acero-claro">{a.nombre}</span>
                <span className="text-texto-2">›</span>
              </Fila>
            ),
        )}
      </Tarjeta>

      <Tarjeta
        titulo="e1RM estimado"
        extra={record > 0 && <span className="cifras text-[17px] text-acero-claro">Récord {decimal(record)} kg</span>}
      >
        <Grafica puntos={puntos} unidad="kg" etiqueta={`e1RM estimado de ${e.nombre}`} />
        <p className="mt-2 text-[13px] text-texto-2">Fórmula de Epley con series de hasta 10 repeticiones.</p>
      </Tarjeta>
    </Pagina>
  );
}
