// Reglas de seguridad de Vetta (NO negociables, ver CLAUDE.md):
// - Fuente de reglas: primero los datos del equipo (revisados por Jesús, farmacéutico jefe:
//   data/botiquin.json, data/principios_activos.json…); si un principio no está, la tabla
//   `principios_activos` de Supabase como respaldo.
// - VERDE solo si el dato está revisado (revisado = true) y es seguro para esa especie.
// - ROJO si está marcado peligro/peligroso (aunque no esté revisado).
// - ÁMBAR en cualquier otro caso (no encontrado, sin revisar, precaución, solo veterinario).
// - Varios principios → el PEOR de todos. Sin principios → ÁMBAR.
// - AZUL: medicamento VETERINARIO (CIMAVet) autorizado para esa especie y sin ningún
//   principio en rojo. No es "seguro": "úsalo con la pauta de tu veterinario".
// - Medicamento veterinario que NO es para esa especie → ROJO (regla del equipo, LEEME-pipetas).
// - Excipientes peligrosos para la especie → aviso visible; un VERDE baja a ÁMBAR.
//   Nunca ponen ROJO por sí solos (depende de la dosis). Sin aviso si es AZUL.

import { normalizar } from "./aemps";
import { colorDeNivel } from "./catalogo";
import { buscarProductoVet, buscarRegla, type ProductoVetEquipo, type ReglaEquipo } from "./reglas";
import type { PrincipioActivo } from "./supabase";

export type Color = "verde" | "azul" | "ambar" | "rojo";
export type Especie = "perro" | "gato";

export type DetallePrincipio = {
  clave: string;
  color: Exclude<Color, "azul">;
  /** De dónde sale la regla: datos del equipo, borrador de Supabase o ninguna. */
  origen: "vetta" | "borrador" | null;
  mensaje: string | null;
  urgencia: boolean;
  /** Compatibilidad con la pantalla: nombre, revisado y notas de la regla usada. */
  encontrado: { nombre: string; revisado: boolean; notas: string | null } | null;
};

export type AvisoExcipiente = { excipiente: string; notas: string | null };

export type ResultadoEspecie = {
  color: Color;
  detalles: DetallePrincipio[];
  /** Medicamento veterinario con esta especie entre las de destino. */
  autorizado: boolean;
  avisos: AvisoExcipiente[];
  /** Mensaje para el dueño (de los datos del equipo o de la regla aplicada). */
  mensaje?: string | null;
  /** Título propio (si no, el genérico del color). */
  titulo?: string | null;
  urgencia?: boolean;
};
export type Evaluacion = Record<Especie, ResultadoEspecie>;

type ColorPA = DetallePrincipio["color"];
const GRAVEDAD: Record<ColorPA, number> = { verde: 0, ambar: 1, rojo: 2 };
const PLURAL: Record<Especie, string> = { perro: "perros", gato: "gatos" };

/**
 * Busca la fila de Supabase de un principio. Casa exacto o con sal añadida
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

/** Color del semáforo para una regla del equipo (azul/gris no aplican a un principio suelto). */
function colorRegla(regla: ReglaEquipo, especie: Especie): ColorPA {
  const c = colorDeNivel(regla[especie].nivel, regla.revisado);
  return c === "rojo" || c === "verde" ? c : "ambar";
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
  nregistro?: string;
  nombre?: string;
};

function detalleRegla(clave: string, regla: ReglaEquipo, especie: Especie): DetallePrincipio {
  return {
    clave,
    color: colorRegla(regla, especie),
    origen: "vetta",
    mensaje: regla[especie].mensaje,
    urgencia: regla.urgencia[especie],
    encontrado: { nombre: regla.nombre, revisado: regla.revisado, notas: null },
  };
}

function detalle(clave: string, especie: Especie, tabla: PrincipioActivo[]): DetallePrincipio {
  const regla = buscarRegla(clave);
  if (regla) return detalleRegla(clave, regla, especie);
  const fila = buscarPrincipio(clave, tabla);
  return {
    clave,
    color: colorPrincipio(fila, especie),
    origen: fila ? "borrador" : null,
    mensaje: null,
    urgencia: false,
    encontrado: fila ? { nombre: fila.nombre, revisado: fila.revisado, notas: fila.notas } : null,
  };
}

function excipientePeligroso(ex: string, especie: Especie, tabla: PrincipioActivo[]): AvisoExcipiente | null {
  const regla = buscarRegla(ex);
  if (regla) return regla[especie].nivel === "peligro" ? { excipiente: ex, notas: regla[especie].mensaje } : null;
  const fila = buscarPrincipio(claveExcipiente(ex), tabla);
  return fila && fila[especie] === "peligroso" ? { excipiente: ex, notas: fila.notas } : null;
}

/** Especies de CIMAVet ("Perros", "Gatos", "Bovino"…) → perro/gato. */
function especiesVetta(especies: string[]): Especie[] {
  return (["perro", "gato"] as const).filter((e) => autorizadoPara(especies, e));
}

/**
 * Excepción al AZUL: medicamentos veterinarios que Jesús ha revisado expresamente como
 * seguros para esa especie → VERDE (solo si ya están autorizados para ella y sin ningún rojo).
 * Clave: nº de registro de CIMAVet.
 */
const VET_REVISADO_VERDE: Record<string, Especie[]> = {
  "3101 ESP": ["perro"], // Effitix 268 mg/2400 mg perros grandes — visto bueno de Jesús, 22-nov
  "2351 ESP": ["perro"], // Seresto collar perros > 8 kg — visto bueno de Jesús, 22-nov
};

export function evaluar(med: DatosEvaluacion, tabla: PrincipioActivo[]): Evaluacion {
  const esVet = med.fuente === "cimavet";
  const productoVet: ProductoVetEquipo | null = esVet
    ? buscarProductoVet(med.nregistro ?? "", med.nombre ?? "", especiesVetta(med.especies))
    : null;
  // Medicamento de uso humano cuyo NOMBRE COMERCIAL está en los datos del equipo
  // (p. ej. "Pharmagrip…" → Antigripales: peligro en perro y gato). Se suma a sus principios: gana el peor.
  const reglaNombre = esVet ? null : buscarRegla(med.nombre ?? "");

  const porEspecie = (especie: Especie): ResultadoEspecie => {
    const detalles = med.claves.map((c) => detalle(c, especie, tabla));
    if (reglaNombre && !detalles.some((d) => d.encontrado?.nombre === reglaNombre.nombre))
      detalles.push(detalleRegla(reglaNombre.nombre.toLowerCase(), reglaNombre, especie));
    const avisos = med.excipientes
      .map((ex) => excipientePeligroso(ex, especie, tabla))
      .filter((a): a is AvisoExcipiente => a !== null);

    const peor = detalles.length
      ? detalles.reduce((p, d) => (GRAVEDAD[d.color] > GRAVEDAD[p.color] ? d : p))
      : null;
    const peorPA: ColorPA = peor?.color ?? "ambar";
    const autorizado = esVet && autorizadoPara(med.especies, especie);
    const paraOtraEspecie = esVet && med.especies.length > 0 && !autorizado;

    let color: Color = peorPA;
    let mensaje: string | null = peor?.mensaje ?? null;
    let urgencia = detalles.some((d) => d.color === "rojo" && d.urgencia);

    if (peorPA === "rojo") {
      color = "rojo";
    } else if (autorizado && VET_REVISADO_VERDE[med.nregistro ?? ""]?.includes(especie)) {
      color = "verde";
      mensaje = `Revisado por nuestro farmacéutico para ${PLURAL[especie]}. Usa la presentación de su peso.`;
    } else if (autorizado) {
      color = "azul";
      mensaje = `Autorizado para ${PLURAL[especie]}. Usa la presentación de su peso.`;
    } else if (paraOtraEspecie) {
      // Regla del equipo: producto veterinario de otra especie → ROJO.
      color = "rojo";
      const para = med.especies.join(", ").toLowerCase();
      if (especie === "gato" && productoVet?.noUsarEnGatos) {
        mensaje = `Este producto es para ${para}. En el gato puede ser mortal: no lo uses.`;
        urgencia = true;
      } else {
        mensaje = `Este producto es para ${para}, no para ${PLURAL[especie]}.`;
      }
    } else if (avisos.length && peorPA === "verde") {
      color = "ambar";
    }

    // Si está autorizado para la especie, su formulación ya contempla los excipientes.
    return { color, detalles, autorizado, avisos: autorizado ? [] : avisos, mensaje, urgencia };
  };
  return { perro: porEspecie("perro"), gato: porEspecie("gato") };
}

/** Ficha de pipeta/collar del equipo para un medicamento de CIMAVet (o null). */
export function productoVetDe(med: DatosEvaluacion): ProductoVetEquipo | null {
  if (med.fuente !== "cimavet") return null;
  return buscarProductoVet(med.nregistro ?? "", med.nombre ?? "", especiesVetta(med.especies));
}

/**
 * Productos para mascotas que no son medicamento (piensos, snacks, complementos).
 * Mismas reglas: VERDE solo revisado + seguro, ROJO si "peligroso", ÁMBAR en el resto.
 * Los avisos de ingredientes bajan un verde a ámbar pero nunca ponen rojo por sí solos.
 * En ámbar el texto depende de lo que sepamos (no se remite al farmacéutico: no es medicamento).
 */
export function evaluarProducto(
  fila: { perro: string; gato: string; revisado: boolean } | null,
  avisos: { ingrediente: string; perro: boolean; gato: boolean; notas: string | null }[],
  contexto: { encontrado: boolean; conIngredientes: boolean } = { encontrado: true, conIngredientes: false },
): Evaluacion {
  const porEspecie = (especie: Especie): ResultadoEspecie => {
    const propios = avisos
      .filter((a) => a[especie])
      .map((a) => ({ excipiente: a.ingrediente, notas: a.notas }));
    let color: Color = colorPrincipio(fila as PrincipioActivo | null, especie);
    if (color === "verde" && propios.length) color = "ambar";
    const base = { color, detalles: [], autorizado: false, avisos: propios };
    if (color !== "ambar") return base;
    if (propios.length)
      return {
        ...base,
        titulo: "Ingredientes de riesgo",
        mensaje: `Lleva ingredientes peligrosos para ${PLURAL[especie]}. Revisa la composición.`,
      };
    // Revisado y seguro solo para la otra especie (p. ej. Flexadin Young Dog): no es para esta.
    const otra: Especie = especie === "perro" ? "gato" : "perro";
    if (fila?.revisado && fila[especie] === "consultar" && fila[otra] === "seguro")
      return {
        ...base,
        titulo: `Revisado solo para ${PLURAL[otra]}`,
        mensaje: `No está recomendado para ${PLURAL[especie]}. Consulta a tu veterinario antes de dárselo.`,
      };
    if (!contexto.encontrado)
      return { ...base, titulo: "Producto no registrado", mensaje: "Todavía no tenemos este producto. Fotografía sus ingredientes y te decimos si lleva algo peligroso." };
    if (!contexto.conIngredientes)
      return { ...base, titulo: "Revisa la etiqueta", mensaje: "Aún no tenemos los ingredientes de este producto. Haz una foto de la lista y te la analizamos." };
    return { ...base, titulo: "Nada peligroso detectado", mensaje: "Ningún ingrediente de nuestra lista de riesgo. Si tu mascota tiene alergias o una enfermedad, revisa la composición." };
  };
  return { perro: porEspecie("perro"), gato: porEspecie("gato") };
}
