// Extracción del Código Nacional (CN, 6 dígitos) desde lo que teclea el usuario
// o lo que lee el escáner. Sin dependencias: se usa en cliente y servidor.

/** GTIN de medicamentos españoles: prefijo 847000 + CN (6) + dígito de control. */
function cnDesdeGtin(gtin: string): string | null {
  const g = gtin.replace(/^0+(?=847000)/, ""); // GTIN-14 "0847000…" → EAN-13
  const m = /^847000(\d{6})\d$/.exec(g);
  return m ? m[1] : null;
}

/**
 * Acepta:
 * - "720447", "720447.6", "7204476" (CN con dígito de control)
 * - EAN-13 "8470007204476"
 * - DataMatrix GS1 "]d2" / "(01)08470007204476(17)…(10)…(21)…" con o sin separadores FNC1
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
  if (/^\d{6}$/.test(limpio)) return limpio;
  if (/^\d{7}$/.test(limpio)) return limpio.slice(0, 6);
  if (/^\d{13,14}$/.test(limpio)) return cnDesdeGtin(limpio);
  return null;
}
