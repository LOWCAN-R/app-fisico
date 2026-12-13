"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { claveDia, desdeClave } from "@/dominio/fechas";
import { sumar } from "@/dominio/macros";
import { revisarAjuste } from "@/datos/ajustes";
import { db } from "@/datos/db";
import { rutinaDeHoy, sesionAbierta } from "@/datos/entreno";
import { objetivoVigente, registrosDelDia } from "@/datos/nutricion";
import { useConsulta } from "@/datos/useDb";
import { Boton } from "@/ui/Boton";
import { Dial } from "@/ui/Dial";
import { Pagina } from "@/ui/Cabecera";
import { Tarjeta } from "@/ui/Tarjeta";

const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const horaMadrid = () =>
  new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Europe/Madrid" }).format(new Date());

export function Inicio() {
  const hoy = claveDia();
  const [hora, setHora] = useState("");
  useEffect(() => {
    revisarAjuste(db(), hoy);
    const tic = () => setHora(horaMadrid());
    const t0 = setTimeout(tic, 0);
    const t = setInterval(tic, 60_000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, [hoy]);

  const datos = useConsulta(async (b) => {
    const perfil = await b.perfil.get("yo");
    const objetivo = await objetivoVigente(b, hoy);
    const total = sumar(await registrosDelDia(b, hoy));
    const pesoHoy = await b.pesos.get(hoy);
    const ultimoPeso = await b.pesos.orderBy("fecha").last();
    const rutina = await rutinaDeHoy(b, hoy);
    const abierta = await sesionAbierta(b);
    const hecha = (await b.sesiones.where("fecha").equals(hoy).toArray()).some((s) => s.fin);
    const supl = await b.suplementos.get(hoy);
    const pendientes = await b.sugerenciasAjuste.where("estado").equals("pendiente").count();
    return { perfil, objetivo, total, pesoHoy, ultimoPeso, rutina, abierta, hecha, supl, pendientes };
  });
  const [peso, setPeso] = useState("");

  if (!datos?.perfil || !datos.objetivo) return <Pagina>{null}</Pagina>;
  const { perfil, objetivo, total, pesoHoy, ultimoPeso, rutina, abierta, hecha, supl, pendientes } = datos;
  const proxima = hora ? perfil.horasComidas.findIndex((h) => h > hora) : -1;

  return (
    <Pagina>
      <header className="flex items-end justify-between px-1">
        <div>
          <p className="versalitas text-[12px] text-texto-2">{fechaLarga.format(desdeClave(hoy))}</p>
          <h1 className="versalitas text-[22px] text-marfil">Cuaderno</h1>
        </div>
        <Link href="/ajustes/" className="versalitas flex min-h-11 items-center px-1 text-[13px] text-texto-2">
          Ajustes
        </Link>
      </header>

      <Tarjeta>
        <Dial
          kcal={total.kcal}
          kcalObjetivo={objetivo.kcal}
          proteina={total.proteina}
          proteinaObjetivo={objetivo.proteina}
          peso={pesoHoy?.kg ?? ultimoPeso?.kg}
        />
        <p className="mt-3 text-center text-[13px] text-texto-2">Aguja: calorías · Segundera rubí: proteína · Toca para ver cifras</p>
      </Tarjeta>

      {!pesoHoy && (
        <Tarjeta titulo="Peso de esta mañana">
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const kg = Number(peso.replace(",", "."));
              if (kg > 30 && kg < 250) await db().pesos.put({ fecha: hoy, kg });
            }}
          >
            <input
              inputMode="decimal"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              placeholder={ultimoPeso ? String(ultimoPeso.kg).replace(".", ",") : "64,0"}
              aria-label="Peso en kg"
              className="ventana cifras min-h-12 w-32 px-3 text-center text-[26px] placeholder:text-black/35"
            />
            <Boton type="submit" className="flex-1">
              Guardar
            </Boton>
          </form>
          <p className="mt-2 text-[13px] text-texto-2">En ayunas, después de ir al baño. La media de 7 días es la que cuenta.</p>
        </Tarjeta>
      )}

      {pendientes > 0 && (
        <Link href="/nutricion/objetivos/" className="caja flex min-h-14 items-center justify-between gap-3 px-5 text-acero-claro">
          <span className="flex items-center gap-3">
            <span className="baguette" style={{ height: 16 }} />
            Hay un ajuste de calorías para revisar
          </span>
          ›
        </Link>
      )}

      <Tarjeta titulo="Hoy">
        <ul className="space-y-1">
          <li className="flex min-h-11 items-center justify-between gap-3">
            <span className="text-acero-claro">{rutina ? rutina.nombre : "Descanso"}</span>
            {rutina &&
              (hecha ? (
                <span className="flex items-center gap-2 text-[14px] text-texto-2">
                  <span className="baguette" style={{ height: 12, width: 4 }} /> Hecho
                </span>
              ) : (
                <Link href={abierta ? "/entreno/sesion/" : "/entreno/"} className="text-[14px] text-marfil underline decoration-acero underline-offset-4">
                  {abierta ? "Continuar" : `A las ${perfil.horaEntreno}`}
                </Link>
              ))}
          </li>
          {proxima >= 0 && (
            <li className="flex min-h-11 items-center justify-between gap-3">
              <span className="text-acero-claro">Próxima comida</span>
              <Link href={`/nutricion/anadir/?comida=${proxima}&fecha=${hoy}`} className="cifras text-[18px] text-marfil">
                {perfil.horasComidas[proxima]} ›
              </Link>
            </li>
          )}
          {perfil.creatina && (
            <li className="flex min-h-11 items-center justify-between gap-3">
              <span className="text-acero-claro">Creatina</span>
              <input
                type="checkbox"
                aria-label="Creatina tomada"
                checked={!!supl?.creatina}
                onChange={(e) => db().suplementos.put({ ...(supl ?? { fecha: hoy }), fecha: hoy, creatina: e.target.checked })}
                className="h-6 w-6 accent-[#9B111E]"
              />
            </li>
          )}
        </ul>
      </Tarjeta>
    </Pagina>
  );
}
