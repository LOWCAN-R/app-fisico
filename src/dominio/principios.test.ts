import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leerPrincipios } from "./principios";

describe("principios del entrenador", () => {
  it("lee el archivo editable", () => {
    const p = leerPrincipios(readFileSync("content/principios-entrenador.md", "utf8"));
    expect(p.length).toBe(5);
    expect(p[0].titulo).toBe("Entrenamiento natural y sostenible");
  });
  it("ignora los comentarios y acepta líneas sin negrita", () => {
    expect(leerPrincipios("<!--\n- oculto\n-->\n- Uno\n- **Dos.** texto")).toEqual([
      { titulo: "", texto: "Uno" },
      { titulo: "Dos", texto: "texto" },
    ]);
  });
});
