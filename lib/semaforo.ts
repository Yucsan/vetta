// Reglas de seguridad de Vetta (NO negociables, ver CLAUDE.md):
// - VERDE solo si el principio está en la tabla, revisado = true y "seguro" para esa especie.
// - ROJO si está marcado "peligroso" (aunque no esté revisado).
// - ÁMBAR en cualquier otro caso (no encontrado, sin revisar, "consultar").
// - Varios principios → el PEOR de todos. Sin principios → ÁMBAR.

import { normalizar } from "./aemps";
import type { PrincipioActivo } from "./supabase";

export type Color = "verde" | "ambar" | "rojo";
export type Especie = "perro" | "gato";

export type DetallePrincipio = {
  clave: string;
  color: Color;
  /** Fila de la tabla que ha casado, o null si no está. */
  encontrado: { nombre: string; revisado: boolean; notas: string | null } | null;
};

export type ResultadoEspecie = { color: Color; detalles: DetallePrincipio[] };
export type Evaluacion = Record<Especie, ResultadoEspecie>;

const GRAVEDAD: Record<Color, number> = { verde: 0, ambar: 1, rojo: 2 };

/**
 * Busca la fila de un principio. Casa exacto o con sal añadida
 * ("ibuprofeno lisina" → "ibuprofeno"). Si hay varias, la más larga.
 */
export function buscarPrincipio(
  clave: string,
  tabla: PrincipioActivo[],
): PrincipioActivo | null {
  let mejor: PrincipioActivo | null = null;
  for (const fila of tabla) {
    const n = normalizar(fila.nombre);
    if (!n) continue;
    const casa = clave === n || clave.startsWith(n + " ");
    if (casa && (!mejor || n.length > normalizar(mejor.nombre).length)) mejor = fila;
  }
  return mejor;
}

export function colorPrincipio(fila: PrincipioActivo | null, especie: Especie): Color {
  if (!fila) return "ambar";
  const v = fila[especie];
  if (v === "peligroso") return "rojo";
  if (v === "seguro" && fila.revisado === true) return "verde";
  return "ambar";
}

export function evaluar(claves: string[], tabla: PrincipioActivo[]): Evaluacion {
  const porEspecie = (especie: Especie): ResultadoEspecie => {
    const detalles = claves.map((clave): DetallePrincipio => {
      const fila = buscarPrincipio(clave, tabla);
      return {
        clave,
        color: colorPrincipio(fila, especie),
        encontrado: fila
          ? { nombre: fila.nombre, revisado: fila.revisado, notas: fila.notas }
          : null,
      };
    });
    const color: Color = detalles.length
      ? detalles.reduce<Color>(
          (peor, d) => (GRAVEDAD[d.color] > GRAVEDAD[peor] ? d.color : peor),
          "verde",
        )
      : "ambar";
    return { color, detalles };
  };
  return { perro: porEspecie("perro"), gato: porEspecie("gato") };
}
