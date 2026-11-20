// Cliente de las APIs públicas de la AEMPS (CIMAVet y CIMA).
// Campos verificados con respuestas reales: ver docs/apis.md

const CIMAVET = "https://cimavet.aemps.es/cimavet/rest/medicamento";
const CIMA = "https://cima.aemps.es/cima/rest/medicamento";
const TIMEOUT_MS = 8000;

export type Fuente = "cimavet" | "cima";

export type Medicamento = {
  cn: string;
  fuente: Fuente;
  nregistro: string;
  nombre: string;
  /** Nombres tal cual vienen de la API (para mostrar). */
  principiosActivos: string[];
  /** Nombres normalizados (minúsculas, sin tildes) para cruzar con Supabase. */
  claves: string[];
  /** Especies de destino (solo CIMAVet). Informativo, NO es veredicto. */
  especies: string[];
  /** Ficha técnica (PDF/HTML) si existe. */
  fichaUrl: string | null;
};

type PA = { nombre: string };
type Doc = { tipo: number; url: string; urlHtml?: string };
type RespuestaCima = {
  nregistro: string;
  nombre: string;
  principiosActivos?: PA[];
  vtm?: { nombre: string };
  docs?: Doc[];
};
type RespuestaCimaVet = {
  nregistro: string;
  nombre: string;
  principiosActivos?: PA[];
  especies?: { nombre: string }[];
  docs?: Doc[];
};

/** minúsculas, sin tildes, espacios compactados. */
export function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extrae el CN (6 dígitos) de lo que escriba el usuario o lea el escáner.
 * Acepta "720447", "720447.6", "7204476" (con dígito de control) y
 * EAN-13 "847000" + CN + control. Devuelve null si no lo reconoce.
 */
export function extraerCN(entrada: string): string | null {
  const limpio = entrada.trim().split(/[.,]/)[0].replace(/\D/g, "");
  if (/^\d{6}$/.test(limpio)) return limpio;
  if (/^\d{7}$/.test(limpio)) return limpio.slice(0, 6);
  if (/^847000\d{7}$/.test(limpio)) return limpio.slice(6, 12);
  return null;
}

/** Resultado de consultar una API: datos, no encontrado (204) o fallo. */
async function pedir<T>(url: string): Promise<T | null> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 204 || res.status === 404) return null;
  if (!res.ok) throw new Error(`AEMPS respondió ${res.status}`);
  const texto = await res.text();
  if (!texto.trim()) return null;
  return JSON.parse(texto) as T;
}

function ficha(docs?: Doc[]): string | null {
  const ft = docs?.find((d) => d.tipo === 1);
  return ft ? (ft.urlHtml ?? ft.url) : null;
}

/**
 * Busca primero en CIMAVet y, si no hay resultado, en CIMA.
 * Devuelve null si ninguna lo encuentra. Lanza si falla la red de ambas.
 */
export async function buscarPorCN(cn: string): Promise<Medicamento | null> {
  let errorVet: unknown = null;

  try {
    const vet = await pedir<RespuestaCimaVet>(`${CIMAVET}?cn=${cn}`);
    if (vet) {
      const pas = (vet.principiosActivos ?? []).map((p) => p.nombre.trim());
      return {
        cn,
        fuente: "cimavet",
        nregistro: vet.nregistro,
        nombre: vet.nombre,
        principiosActivos: pas,
        claves: pas.map(normalizar),
        especies: (vet.especies ?? []).map((e) => e.nombre),
        fichaUrl: ficha(vet.docs),
      };
    }
  } catch (e) {
    // Si CIMAVet falla, seguimos con CIMA; solo es error si fallan las dos.
    errorVet = e;
  }

  const hum = await pedir<RespuestaCima>(`${CIMA}?cn=${cn}`);
  if (!hum) {
    if (errorVet) throw errorVet;
    return null;
  }
  const pas = (hum.principiosActivos ?? []).map((p) => p.nombre.trim());
  // vtm trae el nombre base sin sal ("ibuprofeno + clorfenamina"), mejor para cruzar.
  const vtm = hum.vtm?.nombre
    ? hum.vtm.nombre.split("+").map(normalizar).filter(Boolean)
    : [];
  return {
    cn,
    fuente: "cima",
    nregistro: hum.nregistro,
    nombre: hum.nombre,
    principiosActivos: pas,
    claves: vtm.length ? vtm : pas.map(normalizar),
    especies: [],
    fichaUrl: ficha(hum.docs),
  };
}
