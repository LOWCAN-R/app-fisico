"use client";

import { useRouter } from "next/navigation";
import { claveDia, diaSemana, NOMBRES_DIA } from "@/dominio/fechas";
import { db } from "@/datos/db";
import { empezarSesion, sesionAbierta, sesionesDeLaSemana } from "@/datos/entreno";
import { useConsulta } from "@/datos/useDb";
import { Boton } from "@/ui/Boton";
import { BotonesAsesor } from "@/ui/Asesor";
import { Cabecera, Fila, Pagina } from "@/ui/Cabecera";
import { SemanaIndices } from "@/ui/Indices";
import { Tarjeta } from "@/ui/Tarjeta";

export function EntrenoInicio({ principios }: { principios: { titulo: string; texto: string }[] }) {
  const router = useRouter();
  const hoy = claveDia();
  const d = diaSemana(hoy);
  const datos = useConsulta(async (b) => {
    const dias = await b.diasRutina.orderBy("dia").toArray();
    const ejercicios = Object.fromEntries((await b.ejercicios.toArray()).map((e) => [e.id, e]));
    const semana = await sesionesDeLaSemana(b, hoy);
    const abierta = await sesionAbierta(b);
    return { dias, ejercicios, semana, abierta };
  });

  if (!datos) return <Pagina>{null}</Pagina>;
  const { dias, ejercicios, semana, abierta } = datos;
  const deHoy = dias.find((x) => x.dia === d);
  const proximo = deHoy ?? dias.find((x) => x.dia > d && !x.opcional) ?? dias[0];
  const hechos = [...new Set(semana.filter((s) => s.fin).map((s) => diaSemana(s.fecha)))];
  const hechaHoy = semana.some((s) => s.fecha === hoy && s.fin);

  const empezar = async () => {
    if (!proximo) return;
    await empezarSesion(db(), proximo);
    router.push("/entreno/sesion/");
  };

  return (
    <Pagina>
      <Cabecera antetitulo={NOMBRES_DIA[d]} titulo="Entreno" extra={<BotonesAsesor ambito="entreno" />} />

      <Tarjeta titulo="Esta semana" extra={<span className="cifras text-[17px] text-acero-claro">{hechos.length} / {dias.filter((x) => !x.opcional).length}</span>}>
        <SemanaIndices plan={dias.map((x) => x.dia)} hechos={hechos} hoy={d} />
      </Tarjeta>

      {proximo && (
        <Tarjeta
          titulo={deHoy ? "Hoy toca" : `Próxima: ${NOMBRES_DIA[proximo.dia].toLowerCase()}`}
          extra={<span className="text-[14px] text-texto-2">{proximo.ejercicios.length} ejercicios</span>}
        >
          <h2 className="text-[22px] font-normal text-marfil">{proximo.nombre}</h2>
          <ul className="mt-3 space-y-1.5 text-[15px] text-acero-claro">
            {proximo.ejercicios.map((p) => (
              <li key={p.ejercicioId} className="flex justify-between gap-3">
                <span>{ejercicios[p.ejercicioId]?.nombre ?? p.ejercicioId}</span>
                <span className="cifras shrink-0 text-[16px] text-texto-2">
                  {p.series} × {p.repsMin}-{p.repsMax}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5">
            {abierta ? (
              <Boton onClick={() => router.push("/entreno/sesion/")} className="w-full">
                Continuar sesión
              </Boton>
            ) : hechaHoy && deHoy ? (
              <p className="text-center text-[15px] text-acero-claro">Sesión de hoy completada.</p>
            ) : (
              <Boton onClick={empezar} className="w-full">
                Empezar {deHoy ? "" : "ahora"}
              </Boton>
            )}
          </div>
        </Tarjeta>
      )}

      <Tarjeta>
        <Fila href="/entreno/rutina/">
          <span className="text-marfil">Rutina</span>
          <span className="text-[14px] text-texto-2">Editar días y ejercicios ›</span>
        </Fila>
        <Fila href="/entreno/ejercicios/">
          <span className="text-marfil">Biblioteca</span>
          <span className="text-[14px] text-texto-2">Técnica, alternativas y marcas ›</span>
        </Fila>
        <Fila href="/entreno/volumen/">
          <span className="text-marfil">Volumen semanal</span>
          <span className="text-[14px] text-texto-2">Series por músculo ›</span>
        </Fila>
      </Tarjeta>

      <Tarjeta titulo="Principios de @leonard.amani">
        <ul className="space-y-3">
          {principios.map((p, i) => (
            <li key={i} className="text-[15px] leading-relaxed text-acero-claro">
              {p.titulo && <span className="text-marfil">{p.titulo}. </span>}
              {p.texto}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] text-texto-2">
          Se editan en <span className="cifras">content/principios-entrenador.md</span>.
        </p>
      </Tarjeta>
    </Pagina>
  );
}
