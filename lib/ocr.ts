// OCR en el propio móvil con Tesseract.js (gratis, sin claves, la foto no sale del teléfono).
// La primera vez descarga el motor y el idioma español desde el CDN de jsDelivr.

export type ProgresoOCR = { fase: string; porcentaje: number };

const FASES: Record<string, string> = {
  "loading tesseract core": "Cargando el lector",
  "initializing tesseract": "Preparando el lector",
  "loading language traineddata": "Descargando español (solo la primera vez)",
  "initializing api": "Preparando el lector",
  "recognizing text": "Leyendo el texto",
};

/** Escala de grises + estirado de contraste + tamaño razonable: mejora mucho a Tesseract. */
async function preparar(archivo: File): Promise<HTMLCanvasElement> {
  const img = await createImageBitmap(archivo);
  const lado = 2000;
  const escala = Math.min(1, lado / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * escala);
  canvas.height = Math.round(img.height * escala);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();

  const datos = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const p = datos.data;
  const grises = new Uint8ClampedArray(p.length / 4);
  let min = 255;
  let max = 0;
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    const g = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
    grises[j] = g;
    if (g < min) min = g;
    if (g > max) max = g;
  }
  const rango = Math.max(1, max - min);
  for (let i = 0, j = 0; i < p.length; i += 4, j++) {
    const v = ((grises[j] - min) * 255) / rango;
    p[i] = p[i + 1] = p[i + 2] = v;
  }
  ctx.putImageData(datos, 0, 0);
  return canvas;
}

/** Lee el texto de la foto. Devuelve el texto en bruto (para que el usuario lo corrija). */
export async function leerTextoDeFoto(archivo: File, onProgreso?: (p: ProgresoOCR) => void): Promise<string> {
  const [{ createWorker }, canvas] = await Promise.all([import("tesseract.js"), preparar(archivo)]);
  const worker = await createWorker("spa", 1, {
    logger: (m) =>
      onProgreso?.({ fase: FASES[m.status] ?? "Procesando", porcentaje: Math.round((m.progress ?? 0) * 100) }),
  });
  try {
    const { data } = await worker.recognize(canvas);
    return data.text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  } finally {
    await worker.terminate();
  }
}
