// Lectura de códigos desde una FOTO (plan B del escáner en vivo).
// La cámara nativa del móvil enfoca mejor y da más resolución que el vídeo.

export type BarcodeDetectorCtor = {
  new (opciones: { formats: string[] }): {
    detect(fuente: ImageBitmapSource): Promise<{ rawValue: string }[]>;
  };
  getSupportedFormats(): Promise<string[]>;
};

export const FORMATOS_DESEADOS = ["data_matrix", "ean_13", "code_39", "code_128"];

export async function detectorNativo(): Promise<InstanceType<BarcodeDetectorCtor> | null> {
  const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (!Detector) return null;
  const soportados = await Detector.getSupportedFormats().catch(() => [] as string[]);
  const formatos = FORMATOS_DESEADOS.filter((f) => soportados.includes(f));
  if (!formatos.includes("data_matrix")) return null;
  return new Detector({ formats: formatos });
}

/** Dibuja una zona de la imagen (proporciones 0-1) en un canvas con lado máximo `lado`. */
function recorte(img: ImageBitmap, x: number, y: number, w: number, h: number, lado: number) {
  const sw = img.width * w;
  const sh = img.height * h;
  const escala = Math.min(1, lado / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * escala);
  canvas.height = Math.round(sh * escala);
  canvas.getContext("2d")!.drawImage(img, img.width * x, img.height * y, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Devuelve los textos de los códigos encontrados en la foto (puede ser vacío). */
export async function leerCodigosDeFoto(archivo: File): Promise<string[]> {
  const img = await createImageBitmap(archivo);
  try {
    const nativo = await detectorNativo();
    if (nativo) {
      const r = await nativo.detect(img).catch(() => []);
      if (r.length) return r.map((c) => c.rawValue);
    }

    const [{ BrowserMultiFormatReader }, { BarcodeFormat, DecodeHintType }] = await Promise.all([
      import("@zxing/browser"),
      import("@zxing/library"),
    ]);
    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.DATA_MATRIX,
      BarcodeFormat.EAN_13,
      BarcodeFormat.CODE_39,
      BarcodeFormat.CODE_128,
    ]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const lector = new BrowserMultiFormatReader(hints);

    // Varios intentos: foto entera a distintos tamaños y zona central ampliada.
    const intentos: [number, number, number, number, number][] = [
      [0, 0, 1, 1, 1600],
      [0.2, 0.2, 0.6, 0.6, 1600],
      [0, 0, 1, 1, 1000],
      [0.3, 0.3, 0.4, 0.4, 1200],
      [0, 0, 1, 1, 2400],
    ];
    for (const [x, y, w, h, lado] of intentos) {
      try {
        return [lector.decodeFromCanvas(recorte(img, x, y, w, h, lado)).getText()];
      } catch {
        /* no encontrado en este intento */
      }
    }
    return [];
  } finally {
    img.close();
  }
}
