import { describe, expect, it } from "vitest";
import { claveDia, diaSemana, inicioSemana, sumarDias } from "./fechas";

describe("fechas en Madrid", () => {
  it("la semana empieza en lunes", () => {
    expect(diaSemana("2026-12-14")).toBe(0); // lunes
    expect(diaSemana("2026-12-13")).toBe(6); // domingo
    expect(inicioSemana("2026-12-13")).toBe("2026-12-07");
  });
  it("usa la hora de Madrid, no UTC", () => {
    // 23:30 UTC del 31 de diciembre ya es 1 de enero en Madrid
    expect(claveDia(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
  it("suma días cruzando el cambio de hora", () => expect(sumarDias("2026-03-28", 2)).toBe("2026-03-30"));
});
