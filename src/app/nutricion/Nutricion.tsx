"use client";

import Link from "next/link";
import { useState } from "react";
import { claveDia, desdeClave, sumarDias } from "@/dominio/fechas";
import { proteinaPorComida, sumar } from "@/dominio/macros";
import { db } from "@/datos/db";
import { objetivoVigente, registrosDelDia } from "@/datos/nutricion";
import { useConsulta } from "@/datos/useDb";
import { fuente } from "@/semillas/fuentes";
import { BarraMacro } from "@/ui/BarraMacro";
import { Boton } from "@/ui/Boton";
import { BotonesAsesor } from "@/ui/Asesor";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { Cita } from "@/ui/Cita";
import { entero } from "@/ui/formato";
import { Tarjeta } from "@/ui/Tarjeta";

const fechaLarga = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export function Nutricion() {
  const hoy = claveDia();
  const [fecha, setFecha] = useState(hoy);
  const datos = useConsulta(
    async (b) => {
      const perfil = await b.perfil.get("yo");
      const objetivo = await objetivoVigente(b, fecha);
      const registros = await registrosDelDia(b, fecha);
      const supl = await b.suplementos.get(fecha);
      const peso = (await b.pesos.where("fecha").belowOrEqual(fecha).last())?.kg ?? perfil?.pesoInicialKg ?? 64;
      return { perfil, objetivo, registros, supl, peso };
    },
    [fecha],
  );
  const [guardando, setGuardando] = useState<number | null>(null);
  const [nombrePlantilla, setNombrePlantilla] = useState("");

  if (!datos?.perfil || !datos.objetivo) return <Pagina>{null}</Pagina>;
  const { perfil, objetivo, registros, supl, peso } = datos;
  const total = sumar(registros);
  const porComida = proteinaPorComida(peso);

  return (
    <Pagina>
      <Cabecera
        antetitulo={fecha === hoy ? "Hoy" : fechaLarga.format(desdeClave(fecha))}
        titulo="Nutrición"
        extra={
          <span className="flex flex-wrap items-start justify-end gap-2">
            <BotonesAsesor ambito="nutricion" />
            <span className="flex">
            <button type="button" aria-label="Día anterior" onClick={() => setFecha(sumarDias(fecha, -1))} className="h-11 w-11 text-[20px] text-acero-claro">
              ‹
            </button>
            <button
              type="button"
              aria-label="Día siguiente"
              disabled={fecha >= hoy}
              onClick={() => setFecha(sumarDias(fecha, 1))}
              className="h-11 w-11 text-[20px] text-acero-claro disabled:opacity-30"
            >
              ›
            </button>
            </span>
          </span>
        }
      />

      <Tarjeta titulo="Total del día" extra={<Link href="/nutricion/objetivos/" className="min-h-8 text-[13px] text-texto-2">Objetivos ›</Link>}>
        <div className="space-y-3">
          <BarraMacro nombre="Calorías" valor={total.kcal} objetivo={objetivo.kcal} unidad="kcal" />
          <BarraMacro nombre="Proteína" valor={total.proteina} objetivo={objetivo.proteina} />
          <BarraMacro nombre="Carbohidratos" valor={total.carbohidratos} objetivo={objetivo.carbohidratos} />
          <BarraMacro nombre="Grasa" valor={total.grasa} objetivo={objetivo.grasa} />
        </div>
      </Tarjeta>

      {perfil.horasComidas.map((hora, i) => {
        const items = registros.filter((r) => r.comida === i);
        const t = sumar(items);
        const ultima = i === perfil.horasComidas.length - 1;
        const antesEntreno = hora < perfil.horaEntreno && (perfil.horasComidas[i + 1] ?? "99") > perfil.horaEntreno;
        const despuesEntreno = hora > perfil.horaEntreno && (perfil.horasComidas[i - 1] ?? "00") < perfil.horaEntreno;
        return (
          <Tarjeta
            key={i}
            titulo={`Comida ${i + 1} · ${hora}`}
            extra={<span className="cifras text-[17px] text-acero-claro">{entero(t.kcal)} kcal · {entero(t.proteina)} g</span>}
          >
            {items.length > 0 && (
              <ul className="mb-3">
                {items.map((r) => (
                  <li key={r.id} className="flex min-h-10 items-center justify-between gap-2 border-b border-acero-sombra/30 last:border-0">
                    <span className="text-[15px] text-acero-claro">
                      {r.nombre} <span className="cifras text-[15px] text-texto-2">{entero(r.gramos)} g</span>
                    </span>
                    <button type="button" onClick={() => db().registrosComida.delete(r.id!)} className="min-h-10 px-2 text-[13px] text-texto-2" aria-label={`Quitar ${r.nombre}`}>
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="flex items-start justify-between gap-2 text-[13px] text-texto-2">
              <span>
                {ultima
                  ? `Antes de dormir: 30-40 g de proteína (lácteos o caseína) es una buena opción.`
                  : antesEntreno || despuesEntreno
                    ? `${antesEntreno ? "Antes" : "Después"} de entrenar: incluye proteína y carbohidratos. Unos ${porComida} g de proteína.`
                    : `Objetivo orientativo: unos ${porComida} g de proteína (0,4 g/kg).`}
              </span>
              <Cita fuente={fuente(ultima ? "snijders2019" : antesEntreno || despuesEntreno ? "kerksick2017" : "schoenfeld2018")} />
            </p>
            <div className="mt-3 flex gap-2">
              <Link href={`/nutricion/anadir/?comida=${i}&fecha=${fecha}`} className="acero flex h-10 flex-1 items-center justify-center rounded-lg text-[14px] font-medium">
                Añadir
              </Link>
              {items.length > 0 && (
                <Boton variante="contorno" onClick={() => setGuardando(guardando === i ? null : i)}>
                  Guardar
                </Boton>
              )}
            </div>
            {guardando === i && (
              <form
                className="mt-3 flex gap-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!nombrePlantilla.trim()) return;
                  await db().plantillasComida.add({
                    id: `propia-${Date.now()}`,
                    nombre: nombrePlantilla.trim(),
                    etiqueta: t.kcal >= 600 ? "densa" : "rapida",
                    items: items.map((r) => ({ alimentoId: r.alimentoId, gramos: r.gramos })),
                  });
                  setNombrePlantilla("");
                  setGuardando(null);
                }}
              >
                <input
                  autoFocus
                  value={nombrePlantilla}
                  onChange={(e) => setNombrePlantilla(e.target.value)}
                  placeholder="Nombre de la comida favorita"
                  className="min-h-11 flex-1 rounded-[12px] border border-acero-sombra bg-black/30 px-3 text-[16px] text-marfil placeholder:text-texto-2"
                />
                <Boton type="submit">Ok</Boton>
              </form>
            )}
          </Tarjeta>
        );
      })}

      {perfil.creatina && (
        <Tarjeta>
          <label className="flex min-h-11 items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-acero-claro">
              Creatina 3-5 g <Cita fuente={fuente("kreider2017")} />
            </span>
            <input
              type="checkbox"
              checked={!!supl?.creatina}
              onChange={(e) => db().suplementos.put({ ...(supl ?? { fecha }), fecha, creatina: e.target.checked })}
              className="h-6 w-6 accent-[#C2183A]"
            />
          </label>
        </Tarjeta>
      )}
    </Pagina>
  );
}
