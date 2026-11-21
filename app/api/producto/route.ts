import { alimentoPorNombre, filasRiesgoComida } from "@/lib/alimentos-riesgo";
import { NOMBRE_CATEGORIA, TITULO_NIVEL, colorDeNivel, type Ficha } from "@/lib/catalogo";
import { extraerEAN } from "@/lib/cn";
import { detectarRiesgos, type AvisoIngrediente } from "@/lib/ingredientes";
import { evaluarProducto, type Color, type Evaluacion, type ResultadoEspecie } from "@/lib/semaforo";
import { guardarEscaneoProducto, leerPrincipios, leerProducto, type ProductoPropio } from "@/lib/supabase";

// GET /api/producto?ean=8437023562413
// Productos que NO son medicamento.
// 1) Nuestra tabla `productos` (ingredientes copiados del envase por el equipo).
// 2) Open Pet Food Facts → producto para mascotas.
// 3) Open Food Facts → alimento para personas (leche, Cola Cao…), cruzado con la comida de Jesús.
// Open Food Facts / Open Pet Food Facts solo LEEN el producto; nunca deciden el color.

const CAMPOS = "code,product_name,product_name_es,brands,ingredients_text,ingredients_text_es,image_front_url";
const OPFF = "https://world.openpetfoodfacts.org/api/v2/product";
const OFF = "https://world.openfoodfacts.org/api/v2/product";

type ProductoAbierto = {
  product_name?: string;
  product_name_es?: string;
  brands?: string;
  ingredients_text?: string;
  ingredients_text_es?: string;
  image_front_url?: string;
};

export type { AvisoIngrediente };

export type TipoProducto = "mascota" | "humano" | "desconocido";

export type RespuestaProducto = {
  ean: string;
  /** Está en nuestra tabla o en alguna base abierta. */
  encontrado: boolean;
  tipoProducto: TipoProducto;
  /** De dónde salen los ingredientes. */
  fuenteIngredientes: "vetta" | "openpetfoodfacts" | "openfoodfacts" | null;
  /** Fila de nuestra tabla revisada. */
  revisado: boolean;
  notas: string | null;
  nombre: string | null;
  marca: string | null;
  imagen: string | null;
  ingredientes: string | null;
  avisos: AvisoIngrediente[];
  evaluacion: Evaluacion;
  /** Alimento de la tabla de Jesús con el que coincide (solo comida de personas). */
  alimento: { nombre: string; revisado: boolean; fuentes: Ficha["fuentes"] } | null;
};

/** null = no encontrado; "error" = fallo de red. */
async function buscarAbierta(base: string, ean: string): Promise<ProductoAbierto | null | "error"> {
  try {
    const res = await fetch(`${base}/${ean}.json?fields=${CAMPOS}`, {
      headers: { "User-Agent": "Vetta-prototipo/0.1", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    // No encontrado → HTTP 404 con {"status":0}; no es un error.
    if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { status: number; product?: ProductoAbierto };
    return json.status === 1 && json.product ? json.product : null;
  } catch (e) {
    console.error("[api/producto]", base, ean, e);
    return "error";
  }
}

/** Comida de personas: si coincide con la tabla de Jesús, su nivel y mensaje; si no, ámbar. */
function evaluarAlimento(ficha: Ficha | null, avisos: AvisoIngrediente[]): Evaluacion {
  const porEspecie = (e: "perro" | "gato"): ResultadoEspecie => {
    const propios = avisos.filter((a) => a[e]).map((a) => ({ excipiente: a.notas ?? a.ingrediente, notas: null }));
    if (ficha) {
      const c = colorDeNivel(ficha[e].nivel, ficha.revisado);
      const color: Color = c === "gris" ? "ambar" : c;
      return {
        color,
        detalles: [],
        autorizado: false,
        avisos: propios,
        titulo: TITULO_NIVEL[ficha[e].nivel],
        mensaje: ficha[e].mensaje,
        urgencia: ficha.urgencia[e],
      };
    }
    return {
      color: "ambar",
      detalles: [],
      autorizado: false,
      avisos: propios,
      titulo: propios.length ? "Ingredientes de riesgo" : "Alimento para personas",
      mensaje: propios.length
        ? "Lleva ingredientes peligrosos para tu mascota. No se lo des."
        : "No es comida para mascotas. Antes de compartirlo, revisa sus ingredientes.",
    };
  };
  return { perro: porEspecie("perro"), gato: porEspecie("gato") };
}

export async function GET(request: Request) {
  const ean = extraerEAN(new URL(request.url).searchParams.get("ean") ?? "");
  if (!ean) {
    return Response.json({ error: "cn_invalido", mensaje: "Código de barras no válido." }, { status: 400 });
  }

  // En paralelo: nuestra tabla, las dos bases abiertas y la tabla de respaldo.
  const [propio, opff, off, tablaSupabase] = await Promise.all([
    leerProducto(ean),
    buscarAbierta(OPFF, ean),
    buscarAbierta(OFF, ean),
    leerPrincipios(),
  ]);

  if (!propio && opff === "error" && off === "error") {
    return Response.json(
      { error: "red", mensaje: "No pudimos consultar las bases de datos de productos. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
  const mascota = opff === "error" ? null : opff;
  const humano = !propio && !mascota && off !== "error" ? off : null;
  const tipoProducto: TipoProducto = propio || mascota ? "mascota" : humano ? "humano" : "desconocido";
  const abierto = mascota ?? humano;

  const ingredientesPropios = propio?.ingredientes?.trim() || null;
  const ingredientesAbiertos = (abierto?.ingredients_text_es || abierto?.ingredients_text || "").trim() || null;
  const ingredientes = ingredientesPropios ?? ingredientesAbiertos;
  const nombre = propio?.nombre || abierto?.product_name_es || abierto?.product_name || null;

  await guardarEscaneoProducto(
    ean,
    nombre,
    tipoProducto === "humano" ? "alimento_humano" : tipoProducto === "mascota" ? "producto_mascota" : "no_registrado",
  );

  // Riesgos: tabla de respaldo + comida tóxica de Jesús (cacao, uva, cebolla, ajo…).
  const tabla = [...(tablaSupabase ?? []), ...filasRiesgoComida()];
  const avisos = ingredientes ? detectarRiesgos(ingredientes, tabla) : [];

  const fila: ProductoPropio | null = propio;
  let evaluacion: Evaluacion;
  let alimento: RespuestaProducto["alimento"] = null;
  if (tipoProducto === "humano") {
    const ficha = alimentoPorNombre(`${nombre ?? ""} ${abierto?.brands ?? ""}`);
    evaluacion = evaluarAlimento(ficha, avisos);
    if (ficha) alimento = { nombre: `${ficha.nombre} (${NOMBRE_CATEGORIA[ficha.categoria].toLowerCase()})`, revisado: ficha.revisado === true, fuentes: ficha.fuentes };
  } else {
    evaluacion = evaluarProducto(fila, avisos, { encontrado: Boolean(propio || mascota), conIngredientes: Boolean(ingredientes) });
  }

  const respuesta: RespuestaProducto = {
    ean,
    encontrado: tipoProducto !== "desconocido",
    tipoProducto,
    fuenteIngredientes: ingredientesPropios ? "vetta" : ingredientesAbiertos ? (mascota ? "openpetfoodfacts" : "openfoodfacts") : null,
    revisado: fila?.revisado ?? false,
    notas: fila?.notas ?? null,
    nombre,
    marca: propio?.marca || abierto?.brands || null,
    imagen: abierto?.image_front_url || null,
    ingredientes,
    avisos,
    evaluacion,
    alimento,
  };
  return Response.json(respuesta);
}
