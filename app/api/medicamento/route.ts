import { buscarPorCN, extraerCN } from "@/lib/aemps";

// GET /api/medicamento?cn=720447
// Proxy a CIMAVet → CIMA (evita CORS y normaliza la respuesta).
export async function GET(request: Request) {
  const entrada = new URL(request.url).searchParams.get("cn") ?? "";
  const cn = extraerCN(entrada);
  if (!cn) {
    return Response.json(
      { error: "cn_invalido", mensaje: "El código nacional debe tener 6 dígitos." },
      { status: 400 },
    );
  }

  try {
    const med = await buscarPorCN(cn);
    if (!med) {
      return Response.json(
        { error: "no_encontrado", mensaje: `No encontramos el medicamento con CN ${cn}.` },
        { status: 404 },
      );
    }
    return Response.json(med);
  } catch (e) {
    console.error("[api/medicamento]", cn, e);
    return Response.json(
      { error: "red", mensaje: "No pudimos consultar la AEMPS. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
}
