import { normalizar } from "@/lib/aemps";
import { extraerEAN } from "@/lib/cn";
import { claveExcipiente } from "@/lib/semaforo";
import { guardarEscaneoProducto, leerPrincipios } from "@/lib/supabase";

// GET /api/producto?ean=8437023562413
// Productos que NO son medicamento (piensos, snacks…). Fuente: Open Pet Food Facts
// (colaborativa, cobertura baja en España: ver docs/apis.md). Nunca da verde.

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
  encontrado: boolean;
  nombre: string | null;
  marca: string | null;
  imagen: string | null;
  ingredientes: string | null;
  avisos: AvisoIngrediente[];
};

export async function GET(request: Request) {
  const ean = extraerEAN(new URL(request.url).searchParams.get("ean") ?? "");
  if (!ean) {
    return Response.json({ error: "cn_invalido", mensaje: "Código de barras no válido." }, { status: 400 });
  }

  let p: ProductoOPFF | null = null;
  try {
    const res = await fetch(`${OPFF}/${ean}.json?fields=${CAMPOS}`, {
      headers: { "User-Agent": "Vetta-prototipo/0.1", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    // No encontrado → HTTP 404 con {"status":0}; lo tratamos como "no registrado", no como error.
    if (!res.ok && res.status !== 404) throw new Error(`OPFF ${res.status}`);
    const json = (await res.json()) as { status: number; product?: ProductoOPFF };
    p = json.status === 1 && json.product ? json.product : null;
  } catch (e) {
    console.error("[api/producto]", ean, e);
    return Response.json(
      { error: "red", mensaje: "No pudimos consultar la base de datos de productos. Inténtalo de nuevo." },
      { status: 502 },
    );
  }

  const ingredientes = (p?.ingredients_text_es || p?.ingredients_text || "").trim() || null;
  const nombre = p?.product_name_es || p?.product_name || null;

  // Guardamos el escaneo (también si no está en la base) y leemos la tabla en paralelo.
  const [tabla] = await Promise.all([
    ingredientes ? leerPrincipios() : Promise.resolve(null),
    guardarEscaneoProducto(ean, nombre),
  ]);

  // Avisos: ingredientes que la tabla marca como peligrosos (p. ej. xilitol). Solo informativo.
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

  const respuesta: RespuestaProducto = {
    ean,
    encontrado: Boolean(p),
    nombre,
    marca: p?.brands || null,
    imagen: p?.image_front_url || null,
    ingredientes,
    avisos,
  };
  return Response.json(respuesta);
}
