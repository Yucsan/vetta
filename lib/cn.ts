// Extracción del Código Nacional (CN, 6 dígitos) desde lo que teclea el usuario
// o lo que lee el escáner. Sin dependencias: se usa en cliente y servidor.

/**
 * Medicamentos cuyo código de barras grande es el del fabricante (no 847000…) → su CN.
 * Comprobado en CIMAVet (presentación comercializada).
 */
const EAN_MEDICAMENTO: Record<string, string> = {
  // Effitix 268 mg/2400 mg perros grandes (Virbac) — CN 583743, caja de 4 pipetas (reg. 3101 ESP;
  // todas las cajas del registro comparten ficha, así que el resultado es el mismo)
  "3597133067484": "583743",
  // Seresto collar 4,50 g + 2,03 g perros > 8 kg (Bayer) — CN 578403 (reg. 2351 ESP), impreso en el envase
  "4007221035923": "578403",
};

/** GTIN de medicamentos españoles: prefijo 847000 + CN (6) + dígito de control. */
function cnDesdeGtin(gtin: string): string | null {
  const g = gtin.length === 14 ? gtin.replace(/^0/, "") : gtin; // GTIN-14 "0…" → EAN-13
  if (EAN_MEDICAMENTO[g]) return EAN_MEDICAMENTO[g];
  const m = /^847000(\d{6})\d$/.exec(g);
  return m ? m[1] : null;
}

/**
 * Acepta:
 * - "720447", "720447.3", "7204473" (CN con dígito de control)
 * - EAN-13 "8470007204473"
 * - DataMatrix GS1 "]d2" / "(01)08470007204473(17)…(10)…(21)…" con o sin separadores FNC1
 * - Code 39 cuyo contenido sea el CN (6-7 dígitos)
 * Devuelve null si no reconoce un CN.
 */
export function extraerCN(entrada: string): string | null {
  const texto = entrada
    .trim()
    .replace(/^\][A-Za-z]\d/, "") // identificador de simbología, p. ej. "]d2"
    .replace(/[()]/g, ""); // formato legible "(01)…"

  // DataMatrix GS1: el GTIN va tras el identificador de aplicación 01.
  const gs1 = /^(?:\x1d)?01(\d{14})/.exec(texto);
  if (gs1) return cnDesdeGtin(gs1[1]);

  const limpio = texto.split(/[.,]/)[0].replace(/\D/g, "");
  if (EAN_MEDICAMENTO[limpio]) return EAN_MEDICAMENTO[limpio];
  if (/^\d{6}$/.test(limpio)) return limpio;
  if (/^\d{7}$/.test(limpio)) return limpio.slice(0, 6);
  if (/^\d{13,14}$/.test(limpio)) return cnDesdeGtin(limpio);
  return null;
}

/** Dígito de control GS1 (EAN-8, EAN-13, GTIN-14) correcto. */
function controlGS1Valido(codigo: string): boolean {
  const d = [...codigo].map(Number);
  const control = d.pop()!;
  const suma = d.reverse().reduce((s, n, i) => s + n * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (suma % 10)) % 10 === control;
}

/**
 * Código de barras de un producto que NO es medicamento (pienso, snack, etc.):
 * EAN-8 / EAN-13 (o GTIN-14 de un DataMatrix) con dígito de control válido.
 * Devuelve el EAN normalizado o null.
 */
export function extraerEAN(entrada: string): string | null {
  const texto = entrada.trim().replace(/^\][A-Za-z]\d/, "").replace(/[()]/g, "");
  const gs1 = /^(?:\x1d)?01(\d{14})/.exec(texto);
  let codigo = gs1 ? gs1[1] : texto.replace(/\s/g, "");
  if (!/^\d{8}$|^\d{12,14}$/.test(codigo)) return null;
  if (codigo.length === 14) codigo = codigo.replace(/^0/, "");
  if (codigo.length === 12) codigo = "0" + codigo; // UPC-A → EAN-13
  return controlGS1Valido(codigo) ? codigo : null;
}

export type CodigoLeido = { tipo: "cn"; cn: string } | { tipo: "producto"; ean: string };

/** Primero intenta CN de medicamento; si no, código de producto. */
export function clasificarCodigo(entrada: string): CodigoLeido | null {
  const cn = extraerCN(entrada);
  if (cn) return { tipo: "cn", cn };
  const ean = extraerEAN(entrada);
  return ean ? { tipo: "producto", ean } : null;
}
