// Reglas de seguridad del equipo (datos revisados por Jesús, farmacéutico jefe) aplicadas
// a lo que devuelve la AEMPS al escanear. Fuente: data/botiquin.json, data/principios_activos.json,
// data/alimentos.json (solo xilitol, que aparece como excipiente) y data/productos.json.
// Si un principio no está aquí, el escáner usa la tabla de Supabase como respaldo.

import alimentos from "@/data/alimentos.json";
import botiquin from "@/data/botiquin.json";
import principios from "@/data/principios_activos.json";
import productos from "@/data/productos.json";
import { normalizarBusqueda, type Especie, type Nivel } from "./catalogo";

type Mensaje = { nivel: string; mensaje: string };

export type ReglaEquipo = {
  /** Nombre con el que aparece en los datos del equipo. */
  nombre: string;
  perro: { nivel: Nivel; mensaje: string };
  gato: { nivel: Nivel; mensaje: string };
  urgencia: Record<Especie, boolean>;
  revisado: boolean;
};

type Entrada = { clave: string; regla: ReglaEquipo };
const ENTRADAS: Entrada[] = [];

function añadir(claves: string[], regla: ReglaEquipo) {
  for (const c of claves) {
    const clave = normalizarBusqueda(c);
    if (clave.length >= 3) ENTRADAS.push({ clave, regla });
  }
}

/** "Aspirina (ácido acetilsalicílico)" → ["Aspirina (ácido acetilsalicílico)", "Aspirina", "ácido acetilsalicílico"] */
function variantes(nombre: string): string[] {
  const dentro = /\(([^)]+)\)/.exec(nombre)?.[1];
  return [nombre, nombre.replace(/\(.*?\)/g, "").trim(), ...(dentro ? [dentro] : [])];
}

type ItemCasa = {
  id: string;
  nombre: string;
  sinonimos: string[];
  perro: Mensaje;
  gato: Mensaje;
  urgencia: boolean;
  revisado: boolean;
};

function reglaCasa(x: ItemCasa): ReglaEquipo {
  return {
    nombre: x.nombre,
    perro: { nivel: x.perro.nivel as Nivel, mensaje: x.perro.mensaje },
    gato: { nivel: x.gato.nivel as Nivel, mensaje: x.gato.mensaje },
    urgencia: { perro: x.urgencia && x.perro.nivel === "peligro", gato: x.urgencia && x.gato.nivel === "peligro" },
    revisado: x.revisado,
  };
}

// Primero los principios activos veterinarios: ante un empate (p. ej. "permetrina") gana su ficha.
type PrincipioVet = { id: string; nombre: string; sinonimos: string[]; perro: Mensaje; gato: Mensaje; urgencia_gato: boolean };
for (const p of principios as PrincipioVet[]) {
  añadir([p.id, p.nombre, ...p.sinonimos], {
    nombre: p.nombre,
    perro: { nivel: p.perro.nivel as Nivel, mensaje: p.perro.mensaje },
    gato: { nivel: p.gato.nivel as Nivel, mensaje: p.gato.mensaje },
    urgencia: { perro: false, gato: p.urgencia_gato },
    revisado: false,
  });
}

for (const x of botiquin as ItemCasa[]) añadir([x.id.replace(/_/g, " "), ...variantes(x.nombre), ...x.sinonimos], reglaCasa(x));
// De la comida solo el xilitol: aparece como excipiente en chicles y comprimidos.
for (const x of (alimentos as ItemCasa[]).filter((a) => a.id === "xilitol")) añadir(["xilitol"], reglaCasa(x));

/**
 * Regla del equipo para un principio activo o excipiente ya normalizado por la AEMPS
 * ("ibuprofeno lisina", "xilitol e 967"). Casa exacto o con sal añadida; gana la clave más larga.
 */
export function buscarRegla(nombre: string): ReglaEquipo | null {
  const c = normalizarBusqueda(nombre.replace(/\(.*?\)/g, " "));
  let mejor: Entrada | null = null;
  for (const e of ENTRADAS) {
    if ((c === e.clave || c.startsWith(e.clave + " ")) && (!mejor || e.clave.length > mejor.clave.length)) mejor = e;
  }
  return mejor?.regla ?? null;
}

// ── Pipetas y collares verificados (data/productos.json) ──
type ProductoVet = {
  nombre: string;
  marca: string;
  especies: Especie[];
  peso_min_kg: number | null;
  peso_max_kg: number | null;
  no_usar_en_gatos: boolean;
  url_fuente: string;
  nota?: string;
};

export type ProductoVetEquipo = {
  marca: string;
  noUsarEnGatos: boolean;
  nota: string | null;
  presentaciones: { nombre: string; pesoMin: number | null; pesoMax: number | null }[];
};

const nreg = (s: string) => s.toUpperCase().replace(/[^0-9A-Z]/g, "");
/** "…/p/1553+ESP/P_1553+ESP.pdf" → "1553ESP" */
function nregistroDeUrl(url: string): string | null {
  const m = /\/(\d+)(?:\+|%20| )ESP/i.exec(url);
  return m ? m[1] + "ESP" : null;
}

/**
 * Ficha del equipo para un medicamento de CIMAVet: por nº de registro y, si no, por marca
 * al principio del nombre, quedándose con las presentaciones de las mismas especies.
 */
export function buscarProductoVet(nregistro: string, nombre: string, especies: Especie[]): ProductoVetEquipo | null {
  const lista = productos as ProductoVet[];
  let coinciden = lista.filter((p) => nregistroDeUrl(p.url_fuente) === nreg(nregistro));
  if (!coinciden.length) {
    const n = normalizarBusqueda(nombre);
    coinciden = lista.filter((p) => {
      const marca = normalizarBusqueda(p.marca);
      return n === marca || n.startsWith(marca + " ");
    });
    // La marca más larga gana ("frontline tri act" antes que "frontline").
    const largo = Math.max(0, ...coinciden.map((p) => p.marca.length));
    coinciden = coinciden.filter((p) => p.marca.length === largo);
  }
  if (!coinciden.length) return null;
  const mismas = coinciden.filter(
    (p) => [...p.especies].sort().join() === [...especies].sort().join(),
  );
  const elegidos = mismas.length ? mismas : coinciden;
  return {
    marca: elegidos[0].marca,
    noUsarEnGatos: elegidos.some((p) => p.no_usar_en_gatos),
    nota: elegidos.find((p) => p.nota)?.nota ?? null,
    // Todas las presentaciones de la marca: cada nombre ya indica especie y peso.
    presentaciones: coinciden.map((p) => ({ nombre: p.nombre, pesoMin: p.peso_min_kg, pesoMax: p.peso_max_kg })),
  };
}
