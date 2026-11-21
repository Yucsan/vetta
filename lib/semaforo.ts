// Reglas de seguridad de Vetta (NO negociables, ver CLAUDE.md):
// - VERDE solo si el principio está en la tabla, revisado = true y "seguro" para esa especie.
// - ROJO si está marcado "peligroso" (aunque no esté revisado).
// - ÁMBAR en cualquier otro caso (no encontrado, sin revisar, "consultar").
// - Varios principios → el PEOR de todos. Sin principios → ÁMBAR.
// - AZUL: medicamento VETERINARIO (CIMAVet) autorizado para esa especie y sin ningún
//   principio en rojo. No es "seguro": significa "úsalo con la pauta de tu veterinario".
// - Excipientes marcados "peligroso" para la especie → aviso visible; un VERDE baja a ÁMBAR.
//   Nunca ponen ROJO por sí solos (depende de la dosis). Sin aviso si es AZUL.

import { normalizar } from "./aemps";
import type { PrincipioActivo } from "./supabase";

export type Color = "verde" | "azul" | "ambar" | "rojo";
export type Especie = "perro" | "gato";

export type DetallePrincipio = {
  clave: string;
  color: Exclude<Color, "azul">;
  /** Fila de la tabla que ha casado, o null si no está. */
  encontrado: { nombre: string; revisado: boolean; notas: string | null } | null;
};

export type AvisoExcipiente = { excipiente: string; notas: string | null };

export type ResultadoEspecie = {
  color: Color;
  detalles: DetallePrincipio[];
  /** Medicamento veterinario con esta especie entre las de destino. */
  autorizado: boolean;
  avisos: AvisoExcipiente[];
};
export type Evaluacion = Record<Especie, ResultadoEspecie>;

type ColorPA = DetallePrincipio["color"];
const GRAVEDAD: Record<ColorPA, number> = { verde: 0, ambar: 1, rojo: 2 };

/**
 * Busca la fila de un principio. Casa exacto o con sal añadida
 * ("ibuprofeno lisina" → "ibuprofeno"). Si hay varias, la más larga.
 */
export function buscarPrincipio(clave: string, tabla: PrincipioActivo[]): PrincipioActivo | null {
  let mejor: PrincipioActivo | null = null;
  for (const fila of tabla) {
    const n = normalizar(fila.nombre);
    if (!n) continue;
    const casa = clave === n || clave.startsWith(n + " ");
    if (casa && (!mejor || n.length > normalizar(mejor.nombre).length)) mejor = fila;
  }
  return mejor;
}

export function colorPrincipio(fila: PrincipioActivo | null, especie: Especie): ColorPA {
  if (!fila) return "ambar";
  const v = fila[especie];
  if (v === "peligroso") return "rojo";
  if (v === "seguro" && fila.revisado === true) return "verde";
  return "ambar";
}

/** "XILITOL (E-967)" → "xilitol" */
export function claveExcipiente(nombre: string): string {
  return normalizar(nombre.replace(/\(.*?\)/g, " "));
}

/** CIMAVet usa "Perros" / "Gatos". */
export function autorizadoPara(especies: string[], especie: Especie): boolean {
  return especies.some((e) => normalizar(e).startsWith(especie));
}

export type DatosEvaluacion = {
  claves: string[];
  excipientes: string[];
  fuente: "cimavet" | "cima";
  especies: string[];
};

export function evaluar(med: DatosEvaluacion, tabla: PrincipioActivo[]): Evaluacion {
  const porEspecie = (especie: Especie): ResultadoEspecie => {
    const detalles = med.claves.map((clave): DetallePrincipio => {
      const fila = buscarPrincipio(clave, tabla);
      return {
        clave,
        color: colorPrincipio(fila, especie),
        encontrado: fila ? { nombre: fila.nombre, revisado: fila.revisado, notas: fila.notas } : null,
      };
    });

    const avisos: AvisoExcipiente[] = [];
    for (const ex of med.excipientes) {
      const fila = buscarPrincipio(claveExcipiente(ex), tabla);
      if (fila && fila[especie] === "peligroso") avisos.push({ excipiente: ex, notas: fila.notas });
    }

    const peorPA: ColorPA = detalles.length
      ? detalles.reduce<ColorPA>((peor, d) => (GRAVEDAD[d.color] > GRAVEDAD[peor] ? d.color : peor), "verde")
      : "ambar";
    const autorizado = med.fuente === "cimavet" && autorizadoPara(med.especies, especie);

    let color: Color = peorPA;
    if (peorPA === "rojo") color = "rojo";
    else if (autorizado) color = "azul";
    else if (avisos.length && peorPA === "verde") color = "ambar";

    // Si está autorizado para la especie, su formulación ya contempla los excipientes.
    return { color, detalles, autorizado, avisos: autorizado ? [] : avisos };
  };
  return { perro: porEspecie("perro"), gato: porEspecie("gato") };
}

/**
 * Productos que no son medicamento. Mismas reglas: VERDE solo revisado + seguro,
 * ROJO si "peligroso", ÁMBAR en el resto. Los avisos de ingredientes bajan un verde
 * a ámbar pero nunca ponen rojo por sí solos. Sin datos propios → ÁMBAR.
 */
export function evaluarProducto(
  fila: { perro: string; gato: string; revisado: boolean } | null,
  avisos: { ingrediente: string; perro: boolean; gato: boolean; notas: string | null }[],
): Evaluacion {
  const porEspecie = (especie: Especie): ResultadoEspecie => {
    const propios = avisos
      .filter((a) => a[especie])
      .map((a) => ({ excipiente: a.ingrediente, notas: a.notas }));
    let color: Color = colorPrincipio(fila as PrincipioActivo | null, especie);
    if (color === "verde" && propios.length) color = "ambar";
    return { color, detalles: [], autorizado: false, avisos: propios };
  };
  return { perro: porEspecie("perro"), gato: porEspecie("gato") };
}
