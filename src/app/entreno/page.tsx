import { readFileSync } from "node:fs";
import path from "node:path";
import { leerPrincipios } from "@/dominio/principios";
import { EntrenoInicio } from "./EntrenoInicio";

export const metadata = { title: "Entreno" };

export default function Entreno() {
  // Se lee al construir la app: edita content/principios-entrenador.md y vuelve a publicar.
  const md = readFileSync(path.join(process.cwd(), "content/principios-entrenador.md"), "utf8");
  return (
    <EntrenoInicio principios={leerPrincipios(md)} />
  );
}
