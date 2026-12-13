"use client";

import { useEffect, useState } from "react";
import { edad, mifflin } from "@/dominio/energia";
import { claveDia } from "@/dominio/fechas";
import { avisosMacros, kcalDe, proteinaPorComida } from "@/dominio/macros";
import { aceptarAjuste, revisarAjuste } from "@/datos/ajustes";
import { db } from "@/datos/db";
import { objetivoVigente } from "@/datos/nutricion";
import { objetivoDesdePerfil } from "@/datos/perfil";
import { useConsulta } from "@/datos/useDb";
import { fuente } from "@/semillas/fuentes";
import { Boton } from "@/ui/Boton";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { Cita } from "@/ui/Cita";
import { decimal, entero } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";

const campo = "cifras min-h-12 w-full rounded-[14px] border border-acero-sombra bg-black/30 px-3 text-center text-[22px] text-marfil";

function Linea({ texto, cita }: { texto: React.ReactNode; cita: string }) {
  return (
    <li className="flex items-start justify-between gap-2 border-b border-acero-sombra/30 py-2.5 text-[15px] leading-snug text-acero-claro last:border-0">
      <span>{texto}</span>
      <Cita fuente={fuente(cita)} />
    </li>
  );
}

export function Objetivos() {
  const hoy = claveDia();
  useEffect(() => {
    revisarAjuste(db(), hoy);
  }, [hoy]);

  const datos = useConsulta(async (b) => ({
    perfil: await b.perfil.get("yo"),
    objetivo: await objetivoVigente(b, hoy),
    peso: (await b.pesos.orderBy("fecha").last())?.kg,
    sugerencias: await b.sugerenciasAjuste.where("estado").equals("pendiente").toArray(),
  }));
  const [edicion, setEdicion] = useState<null | { kcal: string; proteina: string; grasa: string; carbohidratos: string }>(null);

  if (!datos?.perfil || !datos.objetivo) return <Pagina>{null}</Pagina>;
  const { perfil, objetivo, sugerencias } = datos;
  const peso = datos.peso ?? perfil.pesoInicialKg;
  const años = edad(perfil.fechaNacimiento, hoy);
  const reposo = mifflin({ sexo: perfil.sexo, pesoKg: peso, alturaCm: perfil.alturaCm, edad: años });
  const avisos = avisosMacros(objetivo, peso);
  const gkg = objetivo.proteina / peso;
  const grasaPct = Math.round((objetivo.grasa * 9 * 100) / objetivo.kcal);

  const recalcular = async () => {
    await db().objetivosNutricion.add(objetivoDesdePerfil(perfil, peso, hoy, "calculado"));
  };

  return (
    <Pagina>
      <Cabecera antetitulo="Nutrición" volver="/nutricion/" titulo="Objetivos" />

      {sugerencias.map((s) => (
        <Tarjeta key={s.id} titulo="Ajuste sugerido">
          <p className="flex items-start justify-between gap-2 text-[15px] text-acero-claro">
            <span>
              {s.motivo} Te sugiero{" "}
              <span className="cifras text-[18px] text-marfil">
                {s.deltaKcal > 0 ? "+" : "−"}
                {Math.abs(s.deltaKcal)} kcal
              </span>{" "}
              al día (en carbohidratos).
            </span>
            <Cita fuente={fuente("iraki2019")} />
          </p>
          <div className="mt-4 flex gap-2">
            <Boton onClick={() => aceptarAjuste(db(), s.id!, hoy)}>Aceptar</Boton>
            <Boton variante="contorno" onClick={() => db().sugerenciasAjuste.update(s.id!, { estado: "descartada" })}>
              Descartar
            </Boton>
          </div>
        </Tarjeta>
      ))}

      <Tarjeta titulo="Objetivo diario" extra={<span className="text-[13px] text-texto-2">desde {objetivo.desde.split("-").reverse().join("/")}</span>}>
        {edicion ? (
          <form
            className="grid grid-cols-2 gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const n = (s: string) => Math.max(0, Math.round(Number(s.replace(",", ".")) || 0));
              await db().objetivosNutricion.add({
                desde: hoy,
                origen: "manual",
                kcal: n(edicion.kcal),
                proteina: n(edicion.proteina),
                grasa: n(edicion.grasa),
                carbohidratos: n(edicion.carbohidratos),
              });
              setEdicion(null);
            }}
          >
            {(["kcal", "proteina", "carbohidratos", "grasa"] as const).map((k) => (
              <label key={k} className="flex flex-col gap-1">
                <span className="versalitas text-[12px] text-texto-2">{{ kcal: "Kcal", proteina: "Proteína (g)", carbohidratos: "Carbohidratos (g)", grasa: "Grasa (g)" }[k]}</span>
                <input inputMode="numeric" className={campo} value={edicion[k]} onChange={(e) => setEdicion({ ...edicion, [k]: e.target.value })} />
              </label>
            ))}
            <p className="col-span-2 text-[13px] text-texto-2">
              Los macros suman {entero(kcalDe({ proteina: +edicion.proteina || 0, grasa: +edicion.grasa || 0, carbohidratos: +edicion.carbohidratos || 0 }))} kcal.
            </p>
            <Boton type="submit">Guardar</Boton>
            <Boton type="button" variante="contorno" onClick={() => setEdicion(null)}>
              Cancelar
            </Boton>
          </form>
        ) : (
          <>
            <p className="cifras text-[56px] font-light leading-none text-marfil">
              {entero(objetivo.kcal)} <span className="text-[20px] text-texto-2">kcal</span>
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {(
                [
                  ["Proteína", objetivo.proteina],
                  ["Carbohidratos", objetivo.carbohidratos],
                  ["Grasa", objetivo.grasa],
                ] as const
              ).map(([n, v]) => (
                <div key={n}>
                  <dt className="versalitas text-[11px] text-texto-2">{n}</dt>
                  <dd className="cifras text-[26px] text-marfil">{v} g</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex gap-2">
              <Boton
                variante="contorno"
                onClick={() =>
                  setEdicion({
                    kcal: String(objetivo.kcal),
                    proteina: String(objetivo.proteina),
                    grasa: String(objetivo.grasa),
                    carbohidratos: String(objetivo.carbohidratos),
                  })
                }
              >
                Editar
              </Boton>
              <Boton variante="contorno" onClick={recalcular}>
                Recalcular
              </Boton>
            </div>
          </>
        )}
      </Tarjeta>

      {avisos.length > 0 && (
        <Tarjeta titulo="Notas">
          <ul>
            {avisos.map((a) => (
              <Linea key={a.texto} texto={a.texto} cita={a.fuente} />
            ))}
          </ul>
        </Tarjeta>
      )}

      <Tarjeta titulo="Cómo se calcula">
        <ul>
          <Linea
            cita="mifflin1990"
            texto={
              <>
                Gasto en reposo (Mifflin-St Jeor) con {decimal(peso)} kg, {perfil.alturaCm} cm y {años} años:{" "}
                <span className="cifras text-[17px] text-marfil">{entero(reposo)} kcal</span>. Por tu actividad (×{String(perfil.factorActividad).replace(".", ",")}):{" "}
                <span className="cifras text-[17px] text-marfil">{entero(reposo * perfil.factorActividad)} kcal</span>. El factor es una estimación; el ajuste semanal lo corrige con tu peso real.
              </>
            }
          />
          <Linea cita="slater2019" texto={`Superávit moderado de ${perfil.superavit} kcal: suficiente para ganar músculo limitando la grasa.`} />
          <Linea cita="iraki2019" texto={`Ritmo objetivo: 0,25-0,5 % del peso por semana (${decimal(peso * 0.0025)}-${decimal(peso * 0.005)} kg con tu peso).`} />
          <Linea cita="morton2018" texto={`Proteína: ${decimal(gkg)} g/kg. El mínimo útil está en torno a 1,6 g/kg (${entero(peso * 1.6)} g).`} />
          <Linea cita="schoenfeld2018" texto={`Rango útil de proteína 1,6-2,2 g/kg, repartida en 4 comidas de unos ${proteinaPorComida(peso)} g (0,4 g/kg).`} />
          <Linea cita="aragon2017" texto={`Grasa al ${grasaPct} % de las kcal (rango de referencia 20-35 %); el resto, carbohidratos.`} />
        </ul>
      </Tarjeta>

      <Tarjeta titulo="Suplementos con evidencia fuerte">
        <ul>
          <Linea cita="kreider2017" texto="Creatina monohidrato: 3-5 g al día. Segura en personas sanas." />
          <Linea cita="jager2017" texto="Proteína en polvo: solo una forma cómoda de llegar a tu proteína diaria, no es imprescindible." />
          <Linea
            cita="guest2021"
            texto={`Cafeína (opcional): 3-6 mg/kg (${entero(peso * 3)}-${entero(peso * 6)} mg) unos 60 min antes de entrenar. Puede alterar el sueño: evítala por la noche.`}
          />
        </ul>
      </Tarjeta>
    </Pagina>
  );
}
