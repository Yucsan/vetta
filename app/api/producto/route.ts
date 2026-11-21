import { normalizar } from "@/lib/aemps";
import { extraerEAN } from "@/lib/cn";
import { claveExcipiente, evaluarProducto, type Evaluacion } from "@/lib/semaforo";
import { guardarEscaneoProducto, leerPrincipios, leerProducto, type ProductoPropio } from "@/lib/supabase";

// GET /api/producto?ean=8437023562413
// Productos que NO son medicamento (piensos, snacks…).
// 1) Nuestra tabla `productos` (ingredientes copiados del envase por el equipo).
// 2) Open Pet Food Facts (colaborativa, cobertura baja en España; ver docs/apis.md).
// Mismas reglas de seguridad que los medicamentos: verde solo con revisión veterinaria.

const OPFF = "https://world.openpetfoodfacts.org/api/v2/product";
const CAMPOS = "code,product_name,product_name_es,brands,ingredients_text,ingredients_text_es,image_front_url";

type ProductoOPFF = {
  product_name?: string;
  product_name_es?: string;
  brands?: string;
  ingredients_text?: string;
  ingredients_text_es?: string;
  image_front_url?: string;
};

export type AvisoIngrediente = { ingrediente: string; perro: boolean; gato: boolean; notas: string | null };

export type RespuestaProducto = {
  ean: string;
  /** Está en nuestra tabla o en Open Pet Food Facts. */
  encontrado: boolean;
  /** De dónde salen los ingredientes. */
  fuenteIngredientes: "vetta" | "openpetfoodfacts" | null;
  /** Fila de nuestra tabla revisada por un veterinario. */
  revisado: boolean;
  notas: string | null;
  nombre: string | null;
  marca: string | null;
  imagen: string | null;
  ingredientes: string | null;
  avisos: AvisoIngrediente[];
  evaluacion: Evaluacion;
};

/** null = no encontrado; "error" = fallo de red. */
async function buscarOPFF(ean: string): Promise<ProductoOPFF | null | "error"> {
  try {
    const res = await fetch(`${OPFF}/${ean}.json?fields=${CAMPOS}`, {
      headers: { "User-Agent": "Vetta-prototipo/0.1", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    // No encontrado → HTTP 404 con {"status":0}; no es un error.
    if (!res.ok && res.status !== 404) throw new Error(`OPFF ${res.status}`);
    const json = (await res.json()) as { status: number; product?: ProductoOPFF };
    return json.status === 1 && json.product ? json.product : null;
  } catch (e) {
    console.error("[api/producto] OPFF", ean, e);
    return "error";
  }
}

export async function GET(request: Request) {
  const ean = extraerEAN(new URL(request.url).searchParams.get("ean") ?? "");
  if (!ean) {
    return Response.json({ error: "cn_invalido", mensaje: "Código de barras no válido." }, { status: 400 });
  }

  // En paralelo: nuestra tabla, Open Pet Food Facts (también para la foto) y la tabla de riesgos.
  const [propio, opff, tabla] = await Promise.all([leerProducto(ean), buscarOPFF(ean), leerPrincipios()]);

  // Solo es error si no está en nuestra tabla Y falla Open Pet Food Facts.
  if (!propio && opff === "error") {
    return Response.json(
      { error: "red", mensaje: "No pudimos consultar la base de datos de productos. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
  const p = opff === "error" ? null : opff;

  const ingredientesPropios = propio?.ingredientes?.trim() || null;
  const ingredientesOPFF = (p?.ingredients_text_es || p?.ingredients_text || "").trim() || null;
  const ingredientes = ingredientesPropios ?? ingredientesOPFF;
  const nombre = propio?.nombre || p?.product_name_es || p?.product_name || null;

  await guardarEscaneoProducto(ean, nombre);

  // Avisos: ingredientes que la tabla marca como peligrosos (p. ej. xilitol).
  const avisos: AvisoIngrediente[] = [];
  if (ingredientes) {
    const texto = ` ${normalizar(ingredientes).replace(/[^a-z0-9]+/g, " ")} `;
    for (const fila of tabla ?? []) {
      const n = claveExcipiente(fila.nombre);
      const perro = fila.perro === "peligroso";
      const gato = fila.gato === "peligroso";
      if ((perro || gato) && n && texto.includes(` ${n} `)) {
        avisos.push({ ingrediente: fila.nombre, perro, gato, notas: fila.notas });
      }
    }
  }

  const fila: ProductoPropio | null = propio;
  const respuesta: RespuestaProducto = {
    ean,
    encontrado: Boolean(propio || p),
    fuenteIngredientes: ingredientesPropios ? "vetta" : ingredientesOPFF ? "openpetfoodfacts" : null,
    revisado: fila?.revisado ?? false,
    notas: fila?.notas ?? null,
    nombre,
    marca: propio?.marca || p?.brands || null,
    imagen: p?.image_front_url || null,
    ingredientes,
    avisos,
    evaluacion: evaluarProducto(fila, avisos),
  };
  return Response.json(respuesta);
}
