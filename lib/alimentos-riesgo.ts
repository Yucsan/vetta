// Comida de personas: cruce con data/alimentos.json (datos de Jesús).
// - alimentoPorNombre: "Cola Cao Original" → ficha "Chocolate" (por nombre o sinónimo).
// - filasRiesgoComida: ingredientes tóxicos (cacao, uva, cebolla…) para buscar en listas
//   de ingredientes. Lista CERRADA de palabras para evitar falsas alarmas
//   (p. ej. "levadura" o "té" son demasiado genéricas en una etiqueta).

import alimentos from "@/data/alimentos.json";
import { CATALOGO, normalizarBusqueda, type Ficha } from "./catalogo";
import type { PrincipioActivo } from "./supabase";

/** Palabras de ingrediente que delatan un alimento tóxico → id en alimentos.json. */
const INGREDIENTES_RIESGO: Record<string, string[]> = {
  chocolate: ["chocolate", "cacao"],
  uvas_pasas: ["uva", "uvas", "pasas", "uvas pasas"],
  cebolla: ["cebolla", "puerro", "cebollino", "chalota"],
  ajo: ["ajo", "ajo en polvo"],
  xilitol: ["xilitol"],
  cafe_te: ["cafe", "cafeina"],
  alcohol: ["alcohol", "etanol"],
  macadamia: ["macadamia"],
};

type Alimento = { id: string; nombre: string; perro: { nivel: string; mensaje: string }; gato: { nivel: string; mensaje: string }; revisado: boolean };
const ALIMENTOS = alimentos as Alimento[];

const aVeredicto = (nivel: string) => (nivel === "peligro" ? "peligroso" : "consultar") as PrincipioActivo["perro"];

/** Filas con el mismo formato que la tabla de Supabase, para detectarRiesgos(). */
export function filasRiesgoComida(): PrincipioActivo[] {
  const filas: PrincipioActivo[] = [];
  for (const [id, palabras] of Object.entries(INGREDIENTES_RIESGO)) {
    const a = ALIMENTOS.find((x) => x.id === id);
    if (!a) continue;
    for (const p of palabras) {
      filas.push({
        id: 0,
        nombre: p,
        perro: aVeredicto(a.perro.nivel),
        gato: aVeredicto(a.gato.nivel),
        notas: a.nombre,
        fuente: "vetta",
        revisado: a.revisado,
      });
    }
  }
  return filas;
}

const COMIDA = CATALOGO.filter((f) => f.categoria === "comida").map((f) => ({
  ficha: f,
  claves: f.claves.map(normalizarBusqueda).filter((c) => c.length >= 4),
}));

/** Alimento de la tabla de Jesús que aparece en el nombre del producto (gana la clave más larga). */
export function alimentoPorNombre(nombre: string): Ficha | null {
  const n = ` ${normalizarBusqueda(nombre)} `;
  let mejor: { ficha: Ficha; largo: number } | null = null;
  for (const { ficha, claves } of COMIDA) {
    for (const c of claves) {
      if (n.includes(` ${c} `) && (!mejor || c.length > mejor.largo)) mejor = { ficha, largo: c.length };
    }
  }
  return mejor?.ficha ?? null;
}
