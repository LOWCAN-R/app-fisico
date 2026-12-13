/** Búsqueda opcional en Open Food Facts (base abierta de productos). */
import type { Alimento } from "@/datos/tipos";

type ProductoOFF = {
  code?: string;
  product_name?: string;
  product_name_es?: string;
  brands?: string;
  nutriments?: Record<string, number | string | undefined>;
};

const CAMPOS = "code,product_name,product_name_es,brands,nutriments";

function aAlimento(p: ProductoOFF): Alimento | null {
  const n = p.nutriments ?? {};
  const num = (k: string) => Number(n[k] ?? NaN);
  const kcal = num("energy-kcal_100g");
  const nombre = (p.product_name_es || p.product_name || "").trim();
  if (!nombre || !Number.isFinite(kcal)) return null;
  const v = (k: string) => (Number.isFinite(num(k)) ? Math.round(num(k) * 10) / 10 : 0);
  return {
    id: `off-${p.code}`,
    nombre: p.brands ? `${nombre} (${p.brands.split(",")[0].trim()})` : nombre,
    kcal: Math.round(kcal),
    proteina: v("proteins_100g"),
    grasa: v("fat_100g"),
    carbohidratos: v("carbohydrates_100g"),
    origen: "off",
    codigoBarras: p.code,
  };
}

export async function buscarOFF(texto: string): Promise<Alimento[]> {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(texto)}&search_simple=1&json=1&page_size=15&fields=${CAMPOS}&lc=es&cc=es`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Open Food Facts no responde");
  const j = (await r.json()) as { products?: ProductoOFF[] };
  return (j.products ?? []).map(aAlimento).filter((x): x is Alimento => x !== null);
}

export async function porCodigoOFF(codigo: string): Promise<Alimento | null> {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(codigo)}.json?fields=${CAMPOS}`);
  if (!r.ok) return null;
  const j = (await r.json()) as { product?: ProductoOFF; status?: number };
  return j.product ? aAlimento({ ...j.product, code: j.product.code ?? codigo }) : null;
}
