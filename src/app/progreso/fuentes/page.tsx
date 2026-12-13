import { FUENTES } from "@/semillas/fuentes";
import { Cabecera, Pagina } from "@/ui/Cabecera";
import { Tarjeta } from "@/ui/Tarjeta";

export const metadata = { title: "Fuentes" };

export default function Fuentes() {
  return (
    <Pagina>
      <Cabecera antetitulo="Progreso" volver="/progreso/" titulo="Fuentes" />
      <p className="px-1 text-[14px] text-texto-2">
        Cada recomendación de la app se apoya en una de estas publicaciones. Se comprobó que cada DOI existe y dice lo que se afirma.
      </p>
      {FUENTES.map((f) => (
        <Tarjeta key={f.clave}>
          <p className="versalitas text-[11px] text-texto-2">{f.tipo}</p>
          <p className="mt-1 text-[15px] text-marfil">{f.respalda}</p>
          <p className="mt-3 text-[14px] text-acero-claro">
            {f.autores} ({f.anio}). {f.titulo}. <span className="italic">{f.revista}</span>.
          </p>
          <a
            href={`https://doi.org/${f.doi}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block break-all text-[14px] text-marfil underline decoration-acero underline-offset-4"
          >
            doi:{f.doi}
          </a>
        </Tarjeta>
      ))}
    </Pagina>
  );
}
