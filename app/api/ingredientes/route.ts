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

  const [tabla, propio] = await Promise.all([leerPrincipios(), ean ? leerProducto(ean) : Promise.resolve(null)]);
  const avisos = detectarRiesgos(texto, tabla ?? []);
  const respuesta: RespuestaIngredientes = {
    avisos,
    evaluacion: evaluarProducto(propio, avisos),
    datosSeguridad: tabla !== null,
    comprobados: (tabla ?? []).filter((f) => f.perro === "peligroso" || f.gato === "peligroso").length,
  };
  return Response.json(respuesta);
}
