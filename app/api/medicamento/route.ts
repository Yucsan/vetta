import { buscarPorCN, extraerCN, type Medicamento } from "@/lib/aemps";
import type { ProductoVetEquipo } from "@/lib/reglas";
import { evaluar, productoVetDe, type Evaluacion } from "@/lib/semaforo";
import { guardarEscaneo, leerPrincipios } from "@/lib/supabase";

export type RespuestaMedicamento = Medicamento & {
  evaluacion: Evaluacion;
  /** false si no se pudo leer la tabla de respaldo de Supabase. */
  datosSeguridad: boolean;
  /** Ficha del equipo si es una pipeta/collar verificado (no usar en gatos, presentaciones). */
  productoVet: ProductoVetEquipo | null;
};

export type RespuestaError = {
  error: "cn_invalido" | "no_encontrado" | "red";
  mensaje: string;
};

// GET /api/medicamento?cn=720447
// Proxy a CIMAVet → CIMA, cruce con Supabase y registro del escaneo.
export async function GET(request: Request) {
  const entrada = new URL(request.url).searchParams.get("cn") ?? "";
  const cn = extraerCN(entrada);
  if (!cn) {
    return Response.json(
      { error: "cn_invalido", mensaje: "El código nacional debe tener 6 dígitos." } satisfies RespuestaError,
      { status: 400 },
    );
  }

  let med: Medicamento | null;
  try {
    med = await buscarPorCN(cn);
  } catch (e) {
    console.error("[api/medicamento]", cn, e);
    return Response.json(
      { error: "red", mensaje: "No pudimos consultar la AEMPS. Inténtalo de nuevo." } satisfies RespuestaError,
      { status: 502 },
    );
  }

  if (!med) {
    await guardarEscaneo(cn, null, "no_registrado");
    return Response.json(
      { error: "no_encontrado", mensaje: `No encontramos ningún medicamento con el CN ${cn}.` } satisfies RespuestaError,
      { status: 404 },
    );
  }

  const tipo = med.fuente === "cimavet" ? "medicamento_veterinario" : "medicamento_humano";
  const [tabla] = await Promise.all([leerPrincipios(), guardarEscaneo(cn, med.nombre, tipo)]);
  const respuesta: RespuestaMedicamento = {
    ...med,
    evaluacion: evaluar(med, tabla ?? []),
    datosSeguridad: tabla !== null,
    productoVet: productoVetDe(med),
  };
  return Response.json(respuesta);
}
