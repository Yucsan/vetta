import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Solo URL + anon/publishable key (públicas por diseño, protegidas por RLS).
// Se leen de .env.local en local y de Environment Variables en Vercel.
// Se acepta también el nombre que propone Supabase (PUBLISHABLE_KEY).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigurado = Boolean(url && key);

/**
 * Cliente Supabase o null si faltan las variables.
 * Sin Supabase la app sigue funcionando, pero todo sale en ÁMBAR (nunca verde).
 */
export const supabase: SupabaseClient | null = supabaseConfigurado
  ? createClient(url!, key!, { auth: { persistSession: false } })
  : null;

export type Veredicto = "seguro" | "peligroso" | "consultar";

export type PrincipioActivo = {
  id: number;
  nombre: string;
  perro: Veredicto;
  gato: Veredicto;
  notas: string | null;
  fuente: string | null;
  revisado: boolean;
};

/** Tabla completa (son ~50 filas). Devuelve null si no hay Supabase o falla. */
export async function leerPrincipios(): Promise<PrincipioActivo[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("principios_activos")
    .select("id, nombre, perro, gato, notas, fuente, revisado");
  if (error) {
    console.error("[supabase] principios_activos:", error.message);
    return null;
  }
  return data as PrincipioActivo[];
}

/** Registra un escaneo. Nunca rompe la consulta si falla. */
export async function guardarEscaneo(cn: string, nombre: string | null): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from("escaneos")
    .insert({ cn, nombre: nombre ? nombre.slice(0, 300) : null });
  if (error) {
    console.error("[supabase] escaneos:", error.message);
    return false;
  }
  return true;
}

/**
 * Registra el escaneo de un producto (pienso, snack…). Requiere la migración
 * supabase/2026-11-21_escaneos_productos.sql. Nunca rompe la consulta si falla.
 */
export async function guardarEscaneoProducto(ean: string, nombre: string | null): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from("escaneos")
    .insert({ tipo: "producto", ean, nombre: nombre ? nombre.slice(0, 300) : null });
  if (error) {
    console.error("[supabase] escaneos (producto):", error.message);
    return false;
  }
  return true;
}

export type ProductoPropio = {
  ean: string;
  nombre: string | null;
  marca: string | null;
  ingredientes: string | null;
  perro: Veredicto;
  gato: Veredicto;
  notas: string | null;
  fuente: string | null;
  revisado: boolean;
};

/**
 * Producto de nuestra tabla `productos` (ingredientes copiados del envase).
 * null si no está, si no hay Supabase o si falla (la consulta sigue con Open Pet Food Facts).
 */
export async function leerProducto(ean: string): Promise<ProductoPropio | null> {
  if (!supabase) return null;
  // El equipo puede haberlo escrito con o sin el 0 inicial (UPC-A de 12 dígitos).
  const variantes = [...new Set([ean, ean.replace(/^0/, "")])];
  const { data, error } = await supabase
    .from("productos")
    .select("ean, nombre, marca, ingredientes, perro, gato, notas, fuente, revisado")
    .in("ean", variantes)
    .limit(1);
  if (error) {
    console.error("[supabase] productos:", error.message);
    return null;
  }
  return (data?.[0] as ProductoPropio | undefined) ?? null;
}
