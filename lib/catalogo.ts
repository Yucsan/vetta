// Catálogo del equipo (data/*.json) unificado para el buscador.
// Textos y niveles tal cual los entrega el equipo (no cambiar sin Jesús).
// Reglas: verde solo si revisado = true (lo valida Jesús); si no, ámbar + "Pendiente de revisión".

import alimentos from "@/data/alimentos.json";
import botiquin from "@/data/botiquin.json";
import complementos from "@/data/complementos.json";
import fuentesJson from "@/data/fuentes.json";
import principios from "@/data/principios_activos.json";
import productos from "@/data/productos.json";

export type Especie = "perro" | "gato";
export type Nivel =
  | "peligro"
  | "precaucion"
  | "solo_veterinario"
  | "ocasional"
  | "seguro_externo"
  | "no_aplica"
  | "autorizado";
export type ColorNivel = "rojo" | "ambar" | "verde" | "azul" | "gris";

export type Categoria = "comida" | "botiquin" | "principio" | "producto_vet" | "complemento";

export const NOMBRE_CATEGORIA: Record<Categoria, string> = {
  comida: "Comida",
  botiquin: "Botiquín de casa",
  principio: "Principio activo",
  producto_vet: "Producto veterinario",
  complemento: "Complemento o pienso",
};

export type Presentacion = { nombre: string; pesoMin: number | null; pesoMax: number | null };
export type Fuente = { nombre: string; url: string | null };

export type Ficha = {
  id: string;
  categoria: Categoria;
  nombre: string;
  /** Texto con el que se busca (nombre, sinónimos, marcas, principios). */
  claves: string[];
  perro: { nivel: Nivel; mensaje: string };
  gato: { nivel: Nivel; mensaje: string };
  urgencia: Record<Especie, boolean>;
  fuentes: Fuente[];
  /** true = validado por Jesús; false = pendiente; null = dato oficial (CIMA Vet / EMA). */
  revisado: boolean | null;
  nota?: string;
  noUsarEnGatos?: boolean;
  principios?: string[];
  presentaciones?: Presentacion[];
  ingredientes?: string;
  familia?: string;
};

/** minúsculas, sin tildes, sin signos. */
export function normalizarBusqueda(s: string): string {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function colorDeNivel(nivel: Nivel, revisado: boolean | null): ColorNivel {
  switch (nivel) {
    case "peligro":
      return "rojo";
    case "precaucion":
    case "solo_veterinario":
      return "ambar";
    case "ocasional":
    case "seguro_externo":
      // Verde solo con revisión de Jesús.
      return revisado === true ? "verde" : "ambar";
    case "autorizado":
      return "azul";
    case "no_aplica":
      return "gris";
  }
}

export const TITULO_NIVEL: Record<Nivel, string> = {
  peligro: "Peligro",
  precaucion: "Precaución",
  solo_veterinario: "Solo con veterinario",
  ocasional: "Ocasional",
  seguro_externo: "Uso externo",
  no_aplica: "No aplica",
  autorizado: "Medicamento veterinario",
};

const FUENTES: Record<string, Fuente> = Object.fromEntries(
  fuentesJson.map((f) => [f.id, { nombre: f.nombre, url: f.url || null }]),
);

type Mensaje = { nivel: string; mensaje: string };

// ── Comida y botiquín (mismo esquema) ──
type ItemCasa = {
  id: string;
  categoria: string;
  nombre: string;
  sinonimos: string[];
  perro: Mensaje;
  gato: Mensaje;
  urgencia: boolean;
  fuentes: string[];
  revisado: boolean;
};

function desdeCasa(x: ItemCasa, categoria: Categoria): Ficha {
  const perro = { nivel: x.perro.nivel as Nivel, mensaje: x.perro.mensaje };
  const gato = { nivel: x.gato.nivel as Nivel, mensaje: x.gato.mensaje };
  return {
    id: x.id,
    categoria,
    nombre: x.nombre,
    claves: [x.nombre, ...x.sinonimos],
    perro,
    gato,
    urgencia: { perro: x.urgencia && perro.nivel === "peligro", gato: x.urgencia && gato.nivel === "peligro" },
    fuentes: x.fuentes.map((f) => FUENTES[f]).filter(Boolean),
    revisado: x.revisado,
  };
}

// ── Principios activos veterinarios ──
type PrincipioVet = {
  id: string;
  nombre: string;
  sinonimos: string[];
  perro: Mensaje;
  gato: Mensaje;
  urgencia_gato: boolean;
};
const PRINCIPIOS = principios as PrincipioVet[];
const PRINCIPIO_POR_ID = Object.fromEntries(PRINCIPIOS.map((p) => [p.id, p]));

function desdePrincipio(p: PrincipioVet): Ficha {
  return {
    id: "pa_" + p.id,
    categoria: "principio",
    nombre: p.nombre,
    claves: [p.nombre, ...p.sinonimos],
    perro: { nivel: p.perro.nivel as Nivel, mensaje: p.perro.mensaje },
    gato: { nivel: p.gato.nivel as Nivel, mensaje: p.gato.mensaje },
    urgencia: { perro: false, gato: p.urgencia_gato },
    fuentes: [FUENTES.vetta],
    revisado: false,
  };
}

// ── Productos veterinarios: una ficha por marca y especies ──
type ProductoVet = {
  id: string;
  nombre: string;
  marca: string;
  forma: string;
  especies: Especie[];
  peso_min_kg: number | null;
  peso_max_kg: number | null;
  principios_activos: string[];
  no_usar_en_gatos: boolean;
  fuente: string;
  url_fuente: string;
  verificado: boolean;
  nota?: string;
};

const PLURAL: Record<Especie, string> = { perro: "perros", gato: "gatos" };

function nivelProducto(
  especie: Especie,
  especies: Especie[],
  pas: string[],
  noUsarEnGatos: boolean,
): { nivel: Nivel; mensaje: string; urgencia: boolean } {
  if (!especies.includes(especie)) {
    const otra = especies.map((e) => PLURAL[e]).join(" y ");
    if (especie === "gato" && noUsarEnGatos)
      return {
        nivel: "peligro",
        mensaje: `Este producto es para ${otra}. En el gato puede ser mortal: no lo uses.`,
        urgencia: true,
      };
    return { nivel: "peligro", mensaje: `Este producto es para ${otra}, no para ${PLURAL[especie]}.`, urgencia: false };
  }
  const peligroso = pas.map((id) => PRINCIPIO_POR_ID[id]).find((p) => p?.[especie].nivel === "peligro");
  if (peligroso) return { nivel: "peligro", mensaje: peligroso[especie].mensaje, urgencia: true };
  return {
    nivel: "autorizado",
    mensaje: `Autorizado para ${PLURAL[especie]}. Usa la presentación de su peso.`,
    urgencia: false,
  };
}

function urlSegura(u: string): string {
  return u.replace(/ /g, "%20");
}

function desdeProductos(lista: ProductoVet[]): Ficha[] {
  const grupos = new Map<string, ProductoVet[]>();
  for (const p of lista) {
    const k = p.marca + "|" + [...p.especies].sort().join("+");
    grupos.set(k, [...(grupos.get(k) ?? []), p]);
  }
  return [...grupos.values()].map((ps) => {
    const p0 = ps[0];
    const especies = p0.especies;
    const noUsarEnGatos = ps.some((p) => p.no_usar_en_gatos);
    const pas = p0.principios_activos;
    const perro = nivelProducto("perro", especies, pas, noUsarEnGatos);
    const gato = nivelProducto("gato", especies, pas, noUsarEnGatos);
    const nombre = `${p0.marca} ${p0.forma} · ${especies.length === 2 ? "perros y gatos" : PLURAL[especies[0]]}`;
    const fuentes = [...new Map(ps.map((p) => [p.url_fuente, { nombre: p.fuente, url: urlSegura(p.url_fuente) }])).values()];
    return {
      id: "pv_" + p0.id,
      categoria: "producto_vet" as const,
      nombre,
      claves: [p0.marca, nombre, ...ps.map((p) => p.nombre), ...pas.map((id) => PRINCIPIO_POR_ID[id]?.nombre ?? id)],
      perro: { nivel: perro.nivel, mensaje: perro.mensaje },
      gato: { nivel: gato.nivel, mensaje: gato.mensaje },
      urgencia: { perro: perro.urgencia, gato: gato.urgencia },
      fuentes,
      revisado: ps.every((p) => p.verificado) ? null : false,
      nota: ps.find((p) => p.nota)?.nota,
      noUsarEnGatos,
      principios: pas.map((id) => PRINCIPIO_POR_ID[id]?.nombre ?? id),
      presentaciones: ps.map((p) => ({ nombre: p.nombre, pesoMin: p.peso_min_kg, pesoMax: p.peso_max_kg })),
    };
  });
}

// ── Complementos y piensos ──
type Complemento = {
  id: string;
  familia: string;
  nombre: string;
  especies: Especie[];
  ingredientes: string;
  riesgos: Record<Especie, string>;
  url_ficha: string | null;
  fuente: string;
  revisado: boolean;
};

function desdeComplemento(c: Complemento): Ficha {
  const nivel = (e: Especie) =>
    !c.especies.includes(e) || /^no aplicable/i.test(c.riesgos[e])
      ? { nivel: "no_aplica" as Nivel, mensaje: `No es para ${PLURAL[e]}.` }
      : { nivel: "precaucion" as Nivel, mensaje: c.riesgos[e] };
  return {
    id: c.id,
    categoria: "complemento",
    nombre: c.nombre,
    // Los de dieta o alimentación diaria se encuentran también buscando "pienso".
    claves: [c.nombre, c.familia, /dieta|adulto|peso/i.test(c.familia) ? "pienso" : "complemento"],
    perro: nivel("perro"),
    gato: nivel("gato"),
    urgencia: { perro: false, gato: false },
    fuentes: [{ nombre: c.fuente, url: c.url_ficha }],
    revisado: c.revisado,
    ingredientes: c.ingredientes,
    familia: c.familia,
  };
}

export const CATALOGO: Ficha[] = [
  ...(alimentos as ItemCasa[]).map((x) => desdeCasa(x, "comida")),
  ...(botiquin as ItemCasa[]).map((x) => desdeCasa(x, "botiquin")),
  ...PRINCIPIOS.map(desdePrincipio),
  ...desdeProductos(productos as ProductoVet[]),
  ...(complementos as Complemento[]).map(desdeComplemento),
];

const INDICE = CATALOGO.map((f) => ({ ficha: f, claves: f.claves.map(normalizarBusqueda).filter(Boolean) }));

/** Búsqueda por nombre y sinónimos, sin tildes ni mayúsculas. Devuelve las mejores coincidencias. */
export function buscar(consulta: string, max = 8): Ficha[] {
  const q = normalizarBusqueda(consulta);
  if (q.length < 2) return [];
  const resultados: { ficha: Ficha; puntos: number }[] = [];
  for (const { ficha, claves } of INDICE) {
    let puntos = 0;
    claves.forEach((k, i) => {
      const extra = i === 0 ? 5 : 0; // el nombre pesa algo más que un sinónimo
      let p = 0;
      if (k === q) p = 100;
      else if (k.startsWith(q)) p = 80;
      else if (k.split(" ").some((w) => w.startsWith(q))) p = 70;
      else if (q.length >= 3 && k.includes(q)) p = 50;
      else if (k.length >= 4 && ` ${q} `.includes(` ${k} `)) p = 60; // "gelocatil 1g" contiene "gelocatil"
      if (p) puntos = Math.max(puntos, p + extra);
    });
    if (puntos) resultados.push({ ficha, puntos });
  }
  return resultados.sort((a, b) => b.puntos - a.puntos || a.ficha.nombre.localeCompare(b.ficha.nombre)).slice(0, max).map((r) => r.ficha);
}
