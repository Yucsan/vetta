"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Camera, CameraOff, LoaderCircle, X } from "lucide-react";
import type { IScannerControls } from "@zxing/browser";
import { Button } from "@/components/ui/button";
import { clasificarCodigo } from "@/lib/cn";
import { detectorNativo, leerCodigosDeFoto } from "@/lib/lector-foto";

type EstadoCamara =
  | { tipo: "iniciando" }
  | { tipo: "escaneando" }
  | { tipo: "error"; titulo: string; mensaje: string };

function errorCamara(e: unknown): Extract<EstadoCamara, { tipo: "error" }> {
  const nombre = e instanceof Error ? e.name : "";
  if (nombre === "NotAllowedError" || nombre === "SecurityError")
    return {
      tipo: "error",
      titulo: "Permiso de cámara denegado",
      mensaje:
        "Permite la cámara en los ajustes del navegador (icono junto a la dirección), haz una foto del código o escribe el CN a mano.",
    };
  if (nombre === "NotFoundError" || nombre === "OverconstrainedError")
    return { tipo: "error", titulo: "No hay cámara disponible", mensaje: "Haz una foto del código o escribe el CN a mano." };
  if (nombre === "NotReadableError")
    return {
      tipo: "error",
      titulo: "La cámara está ocupada",
      mensaje: "Cierra otras apps que la estén usando, haz una foto del código o escribe el CN a mano.",
    };
  return { tipo: "error", titulo: "No se pudo abrir la cámara", mensaje: "Haz una foto del código o escribe el CN a mano." };
}

export function Escaner({ onCN, onCerrar }: { onCN: (cn: string) => void; onCerrar: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fotoRef = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState<EstadoCamara>(() =>
    typeof window !== "undefined" && !navigator.mediaDevices?.getUserMedia
      ? {
          tipo: "error",
          titulo: "Cámara en vivo no disponible",
          mensaje: "Necesita HTTPS. Haz una foto del código o escribe el CN a mano.",
        }
      : { tipo: "iniciando" },
  );
  const [aviso, setAviso] = useState<string | null>(null);
  const [motor, setMotor] = useState("");
  const [fotogramas, setFotogramas] = useState(0);
  const [leyendoFoto, setLeyendoFoto] = useState(false);

  // Guardamos el callback para no reiniciar la cámara si cambia la función.
  const onCNRef = useRef(onCN);
  useEffect(() => {
    onCNRef.current = onCN;
  }, [onCN]);

  /**
   * Procesa textos leídos. Prioriza un CN de medicamento; si no hay, acepta un
   * código de producto (pienso, snack…). Devuelve true si entrega un código.
   */
  const terminadoRef = useRef(false);
  function procesar(textos: string[]): boolean {
    if (terminadoRef.current) return true;
    const codigos = textos.map(clasificarCodigo);
    const elegido = codigos.find((c) => c?.tipo === "cn") ?? codigos.find((c) => c?.tipo === "producto");
    if (elegido) {
      terminadoRef.current = true;
      navigator.vibrate?.(80);
      onCNRef.current(elegido.tipo === "cn" ? elegido.cn : elegido.ean);
      return true;
    }
    if (textos.length) setAviso(`Leído «${textos[0].slice(0, 40)}», pero no es un código de medicamento ni de producto.`);
    return false;
  }
  const procesarRef = useRef(procesar);
  useEffect(() => {
    procesarRef.current = procesar;
  });

  useEffect(() => {
    if (estado.tipo === "error") return;
    let controles: IScannerControls | null = null;
    let stream: MediaStream | null = null;
    let temporizador: ReturnType<typeof setTimeout> | null = null;
    let cancelado = false;
    let contador = 0;

    const parar = () => {
      if (temporizador) clearTimeout(temporizador);
      controles?.stop();
      stream?.getTracks().forEach((t) => t.stop());
    };
    const contar = () => {
      contador++;
      if (contador % 10 === 0) setFotogramas(contador);
    };

    (async () => {
      try {
        // Resolución alta: los DataMatrix de las cajas son muy pequeños.
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        });
        if (cancelado || !videoRef.current) return parar();

        // Enfoque continuo si el móvil lo permite (no todos).
        const pista = stream.getVideoTracks()[0];
        await pista
          .applyConstraints({ advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet] })
          .catch(() => {});

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play().catch(() => {});
        if (cancelado) return parar();

        const ajustes = pista.getSettings();
        const resolucion = ajustes.width ? `${ajustes.width}×${ajustes.height}` : "?";

        // 1) Detector nativo del navegador (Chrome Android): rápido y fiable.
        const nativo = await detectorNativo();
        if (nativo) {
          setMotor(`nativo · ${resolucion}`);
          setEstado({ tipo: "escaneando" });
          const bucle = async () => {
            if (cancelado || terminadoRef.current) return;
            try {
              if (video.readyState >= 2) {
                const codigos = await nativo.detect(video);
                contar();
                if (procesarRef.current(codigos.map((c) => c.rawValue))) return parar();
              }
            } catch {
              /* fotograma no válido: seguimos */
            }
            temporizador = setTimeout(bucle, 120);
          };
          bucle();
          return;
        }

        // 2) Respaldo: ZXing (JavaScript) sobre el mismo vídeo.
        setMotor(`zxing · ${resolucion}`);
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
        const lector = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 100 });
        if (cancelado) return parar();
        controles = await lector.decodeFromVideoElement(video, (resultado) => {
          contar();
          if (resultado && procesarRef.current([resultado.getText()])) parar();
        });
        if (cancelado) return parar();
        setEstado({ tipo: "escaneando" });
      } catch (e) {
        console.error("[escaner]", e);
        parar();
        if (!cancelado) setEstado(errorCamara(e));
      }
    })();

    return () => {
      cancelado = true;
      parar();
    };
    // Solo se arranca una vez al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function alElegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setLeyendoFoto(true);
    setAviso(null);
    try {
      const textos = await leerCodigosDeFoto(archivo);
      if (!procesar(textos) && textos.length === 0) {
        setAviso("No encontramos ningún código en la foto. Hazla más cerca, enfocada y con buena luz.");
      }
    } catch (err) {
      console.error("[escaner foto]", err);
      setAviso("No pudimos leer la foto. Inténtalo de nuevo o escribe el CN a mano.");
    } finally {
      setLeyendoFoto(false);
    }
  }

  const botonFoto = (
    <>
      <input
        ref={fotoRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={alElegirFoto}
      />
      <Button size="lg" variant="secondary" className="h-12 text-base" disabled={leyendoFoto} onClick={() => fotoRef.current?.click()}>
        {leyendoFoto ? <LoaderCircle className="size-5 animate-spin" /> : <Camera className="size-5" />}
        {leyendoFoto ? "Leyendo foto…" : "Hacer foto del código"}
      </Button>
    </>
  );

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white" role="dialog" aria-label="Escáner">
      <div className="flex items-center justify-between p-4">
        <p className="font-semibold">Escanear código</p>
        <Button
          variant="ghost"
          size="icon-lg"
          className="text-white hover:bg-white/10 hover:text-white"
          onClick={onCerrar}
          aria-label="Cerrar escáner"
        >
          <X className="size-6" />
        </Button>
      </div>

      {estado.tipo === "error" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
          <CameraOff className="size-12 opacity-80" />
          <p className="text-lg font-semibold">{estado.titulo}</p>
          <p className="text-sm opacity-80">{estado.mensaje}</p>
          {botonFoto}
          {aviso && <p className="text-sm text-amber-300">{aviso}</p>}
          <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white" onClick={onCerrar}>
            Escribir el CN a mano
          </Button>
        </div>
      ) : (
        <>
          <div className="relative flex-1 overflow-hidden">
            <video ref={videoRef} className="absolute inset-0 size-full object-cover" muted playsInline autoPlay />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-40 w-72 max-w-[85%] rounded-2xl border-4 border-white/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>
            {estado.tipo === "iniciando" && (
              <div className="absolute inset-0 flex items-center justify-center gap-2">
                <LoaderCircle className="size-5 animate-spin" /> Abriendo cámara…
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 p-4 pb-8 text-center text-sm">
            <p>Acerca el DataMatrix (cuadradito) o el código de barras al recuadro, a unos 10-15 cm.</p>
            {aviso && <p className="text-amber-300">{aviso}</p>}
            {botonFoto}
            {motor && (
              <p className="text-xs opacity-50">
                Lector {motor} · {fotogramas} análisis
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
