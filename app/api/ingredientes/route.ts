import { filasRiesgoComida } from "@/lib/alimentos-riesgo";
import { extraerEAN } from "@/lib/cn";
import { detectarRiesgos, type AvisoIngrediente } from "@/lib/ingredientes";
import { evaluarProducto, type Evaluacion } from "@/lib/semaforo";
import { leerPrincipios, leerProducto } from "@/lib/supabase";

// POST /api/ingredientes  { ean?: string, texto: string }
// Analiza una lista de ingredientes (leída por OCR en el móvil y corregida por el usuario).
// No guarda nada. Mismas reglas: los avisos nunca dan verde ni rojo por sí solos.

export type RespuestaIngredientes = {
  avisos: AvisoIngrediente[];
  evaluacion: Evaluacion;
  datosSeguridad: boolean;
  /** Cuántos ingredientes de riesgo (marcados peligroso) se han comprobado. */
  comprobados: number;
};

const MAX = 5000;

export async function POST(request: Request) {
  let cuerpo: { ean?: unknown; texto?: unknown };
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "cn_invalido", mensaje: "Petición no válida." }, { status: 400 });
  }
  const texto = typeof cuerpo.texto === "string" ? cuerpo.texto.slice(0, MAX) : "";
  if (!texto.trim()) {
    return Response.json({ error: "cn_invalido", mensaje: "No hay texto que analizar." }, { status: 400 });
  }
  const ean = typeof cuerpo.ean === "string" ? extraerEAN(cuerpo.ean) : null;

  const [tablaSupabase, propio] = await Promise.all([leerPrincipios(), ean ? leerProducto(ean) : Promise.resolve(null)]);
  // Tabla de respaldo + comida tóxica de Jesús (cacao, uva, cebolla, ajo…).
  const tabla = tablaSupabase === null ? null : [...tablaSupabase, ...filasRiesgoComida()];
  const avisos = detectarRiesgos(texto, tabla ?? filasRiesgoComida());
  const respuesta: RespuestaIngredientes = {
    avisos,
    evaluacion: evaluarProducto(propio, avisos, { encontrado: true, conIngredientes: true }),
    datosSeguridad: tabla !== null,
    comprobados: new Set((tabla ?? []).filter((f) => f.perro === "peligroso" || f.gato === "peligroso").map((f) => (f.fuente === "vetta" ? f.notas : f.nombre))).size,
  };
  return Response.json(respuesta);
}
