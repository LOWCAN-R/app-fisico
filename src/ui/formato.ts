const nf0 = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" } as Intl.NumberFormatOptions);
const nf1 = new Intl.NumberFormat("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** 3000 → "3.000" */
export const entero = (n: number) => nf0.format(Math.round(n));
/** 64.2 → "64,2" */
export const decimal = (n: number) => nf1.format(n);
