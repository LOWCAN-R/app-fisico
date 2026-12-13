/** Extrae los principios (líneas "- ") del markdown editable. Admite **negrita**. */
export function leerPrincipios(md: string): { titulo: string; texto: string }[] {
  const sinComentarios = md.replace(/<!--[\s\S]*?-->/g, "");
  return sinComentarios
    .split("\n")
    .filter((l) => l.trim().startsWith("- "))
    .map((l) => {
      const t = l.trim().slice(2);
      const m = t.match(/^\*\*(.+?)\*\*\s*(.*)$/);
      return m ? { titulo: m[1].replace(/\.$/, ""), texto: m[2] } : { titulo: "", texto: t };
    });
}
