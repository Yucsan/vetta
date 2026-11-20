import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Solo URL + anon/publishable key (públicas por diseño, protegidas por RLS).
// Se leen de .env.local en local y de Environment Variables en Vercel.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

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
