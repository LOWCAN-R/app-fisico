import type { Metadata } from "next";
import { BarraNav } from "@/ui/BarraNav";
import { Boton } from "@/ui/Boton";
import { Cita } from "@/ui/Cita";
import { Cronometro } from "@/ui/Cronometro";
import { Dial } from "@/ui/Dial";
import { SemanaIndices, SeriesIndices } from "@/ui/Indices";
import { Tarjeta } from "@/ui/Tarjeta";
import { VentanaFecha } from "@/ui/VentanaFecha";
import { fuente } from "@/semillas/fuentes";

export const metadata: Metadata = { title: "Muestra del sistema de diseño" };

const PALETA = [
  { nombre: "Esfera centro", hex: "#3A332D" },
  { nombre: "Esfera borde", hex: "#121111" },
  { nombre: "Marfil", hex: "#F2EFEA" },
  { nombre: "Acero claro", hex: "#CCC6BD" },
  { nombre: "Acero", hex: "#9A958E" },
  { nombre: "Acero sombra", hex: "#6B6864" },
  { nombre: "Rubí", hex: "#9B111E" },
  { nombre: "Rubí oscuro", hex: "#701F32" },
  { nombre: "Rubí brillo", hex: "#C2183A" },
];

export default function Muestra() {
  return (
    <main className="mx-auto flex max-w-lg flex-col gap-5 px-4 pb-32 pt-8">
      <header className="flex items-end justify-between px-1">
        <div>
          <p className="versalitas text-[12px] text-texto-2">Muestra</p>
          <h1 className="versalitas text-[22px] text-marfil">Sistema de diseño</h1>
        </div>
        <VentanaFecha valor={64.2} etiqueta="Peso" />
      </header>

      <Tarjeta titulo="Dial del día" extra={<span className="text-[13px] text-texto-2">Toca para ver cifras</span>}>
        <Dial kcal={2140} kcalObjetivo={3000} proteina={98} proteinaObjetivo={135} peso={64.2} />
        <p className="mt-4 text-center text-[14px] text-texto-2">
          Aguja de acero: calorías. Segundera rubí: proteína. Una vuelta completa es el objetivo del día.
        </p>
      </Tarjeta>

      <Tarjeta titulo="Esta semana">
        <SemanaIndices plan={[0, 1, 3, 4]} hechos={[0, 1]} hoy={3} />
      </Tarjeta>

      <Tarjeta titulo="Tipografía">
        <p className="cifras text-[64px] font-light leading-none text-marfil">3.000</p>
        <p className="versalitas mt-2 text-[15px] text-acero-claro">Kilocalorías objetivo</p>
        <p className="mt-4 text-[16px] leading-relaxed text-acero-claro">
          Texto corriente en Manrope fina. Las cifras van en Cormorant Garamond con números tabulares, como un fechador:
        </p>
        <p className="cifras mt-2 text-[28px] text-marfil">
          1.111 · 2.468 · 0,25 kg
        </p>
        <p className="mt-3 text-[14px] text-texto-2">Texto secundario: notas, unidades y ayudas.</p>
      </Tarjeta>

      <Tarjeta titulo="Sesión en curso" extra={<span className="text-[13px] text-texto-2">Torso A</span>}>
        <h3 className="text-[19px] font-normal text-marfil">Press banca</h3>
        <p className="mt-1 text-[14px] text-texto-2">
          Última marca: <span className="cifras text-[17px] text-acero-claro">62,5 kg × 9 · RIR 2</span>
        </p>
        <div className="mt-4">
          <SeriesIndices total={3} hechas={1} />
        </div>
        <div className="mt-5 border-t border-acero-sombra/50 pt-5">
          <Cronometro segundos={150} />
        </div>
      </Tarjeta>

      <Tarjeta titulo="Botones">
        <div className="flex flex-wrap gap-3">
          <Boton>Guardar serie</Boton>
          <Boton variante="contorno">Alternativas</Boton>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Recomendación con fuente">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="cifras text-[34px] leading-none text-marfil">
              135 <span className="text-[18px] text-texto-2">g de proteína al día</span>
            </p>
            <p className="mt-2 text-[14px] text-texto-2">Tu objetivo está dentro del rango útil de 1,6 a 2,2 g/kg.</p>
          </div>
          <Cita fuente={fuente("morton2018")} />
        </div>
      </Tarjeta>

      <Tarjeta titulo="Paleta">
        <ul className="grid grid-cols-3 gap-3">
          {PALETA.map((c) => (
            <li key={c.hex} className="flex flex-col gap-1.5">
              <span className="h-12 rounded-[14px] border border-acero-sombra/70" style={{ background: c.hex }} />
              <span className="text-[13px] text-acero-claro">{c.nombre}</span>
              <span className="cifras text-[14px] text-texto-2">{c.hex}</span>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <BarraNav />
    </main>
  );
}
