// Detección de ingredientes de riesgo en un texto (lista del envase u OCR).
// Tolera pequeños errores de lectura del OCR ("xi1itol" → xilitol).

import { normalizar } from "./aemps";
import type { PrincipioActivo } from "./supabase";

export type AvisoIngrediente = {
  ingrediente: string;
  perro: boolean;
  gato: boolean;
  notas: string | null;
  /** Texto tal como aparecía (puede tener errores de OCR). */
  leido: string;
};

// Confusiones típicas del OCR entre dígitos y letras.
const OCR: Record<string, string> = { "0": "o", "1": "l", "3": "e", "4": "a", "5": "s", "8": "b", "|": "l" };

/** Texto → palabras normalizadas (minúsculas, sin tildes, corrigiendo 0/1/5… dentro de palabras). */
export function palabras(texto: string): string[] {
  return normalizar(texto)
    .split(/[^a-z0-9|]+/)
    .filter(Boolean)
    .map((p) => (/[a-z]/.test(p) ? p.replace(/[0134589|]/g, (c) => OCR[c] ?? c) : p));
}

function distancia(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diag = fila[0];
    fila[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = fila[j];
      fila[j] = Math.min(fila[j] + 1, fila[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return fila[b.length];
}

/** Errores admitidos según la longitud: palabras cortas deben coincidir exactas. */
function tolerancia(n: number): number {
  return n >= 9 ? 2 : n >= 5 ? 1 : 0;
}

/**
 * Busca en el texto los nombres de la tabla marcados `peligroso` para perro o gato.
 * Compara ventanas de tantas palabras como tenga el nombre ("acido acetilsalicilico" = 2).
 */
export function detectarRiesgos(texto: string, tabla: PrincipioActivo[]): AvisoIngrediente[] {
  const ps = palabras(texto);
  const avisos: AvisoIngrediente[] = [];
  for (const fila of tabla) {
    const perro = fila.perro === "peligroso";
    const gato = fila.gato === "peligroso";
    if (!perro && !gato) continue;
    const objetivo = palabras(fila.nombre.replace(/\(.*?\)/g, " "));
    if (!objetivo.length) continue;
    const nombre = objetivo.join(" ");
    const max = tolerancia(nombre.length);
    for (let i = 0; i + objetivo.length <= ps.length; i++) {
      const ventana = ps.slice(i, i + objetivo.length).join(" ");
      if (distancia(ventana, nombre) <= max) {
        avisos.push({ ingrediente: fila.nombre, perro, gato, notas: fila.notas, leido: ventana });
        break;
      }
    }
  }
  return avisos;
}
