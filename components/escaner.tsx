"use client";

import { useEffect, useRef, useState } from "react";
import { CameraOff, LoaderCircle, X } from "lucide-react";
import type { IScannerControls } from "@zxing/browser";
import { Button } from "@/components/ui/button";
import { extraerCN } from "@/lib/cn";

// API nativa BarcodeDetector (aún no está en los tipos de TypeScript).
type BarcodeDetectorCtor = {
  new (opciones: { formats: string[] }): { detect(fuente: HTMLVideoElement): Promise<{ rawValue: string }[]> };
  getSupportedFormats(): Promise<string[]>;
};

type EstadoCamara =
  | { tipo: "iniciando" }
  | { tipo: "escaneando"; ultimoNoValido?: string }
  | { tipo: "error"; titulo: string; mensaje: string };

function errorCamara(e: unknown): Extract<EstadoCamara, { tipo: "error" }> {
  const nombre = e instanceof Error ? e.name : "";
  if (nombre === "NotAllowedError" || nombre === "SecurityError")
    return {
      tipo: "error",
      titulo: "Permiso de cámara denegado",
      mensaje:
        "Permite el acceso a la cámara en los ajustes del navegador (icono junto a la dirección) o escribe el CN a mano.",
    };
  if (nombre === "NotFoundError" || nombre === "OverconstrainedError")
    return { tipo: "error", titulo: "No hay cámara disponible", mensaje: "Escribe el CN a mano." };
  if (nombre === "NotReadableError")
    return {
      tipo: "error",
      titulo: "La cámara está ocupada",
      mensaje: "Cierra otras apps que la estén usando o escribe el CN a mano.",
    };
  return { tipo: "error", titulo: "No se pudo abrir la cámara", mensaje: "Escribe el CN a mano." };
}

export function Escaner({ onCN, onCerrar }: { onCN: (cn: string) => void; onCerrar: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [estado, setEstado] = useState<EstadoCamara>(() =>
    typeof window !== "undefined" && !navigator.mediaDevices?.getUserMedia
      ? {
          tipo: "error",
          titulo: "Cámara no disponible",
          mensaje: "La cámara solo funciona con HTTPS. Abre la app desde su dirección https:// o escribe el CN a mano.",
        }
      : { tipo: "iniciando" },
  );
  // Guardamos el callback para no reiniciar la cámara si cambia la función.
  const onCNRef = useRef(onCN);
  useEffect(() => {
    onCNRef.current = onCN;
  }, [onCN]);

  const [motor, setMotor] = useState<string>("");

  useEffect(() => {
    if (estado.tipo === "error") return;
    let controles: IScannerControls | null = null;
    let stream: MediaStream | null = null;
    let temporizador: ReturnType<typeof setTimeout> | null = null;
    let cancelado = false;
    let terminado = false;

    const parar = () => {
      if (temporizador) clearTimeout(temporizador);
      controles?.stop();
      stream?.getTracks().forEach((t) => t.stop());
    };

    // Devuelve true si el texto leído contiene un CN (y termina el escaneo).
    const procesar = (texto: string): boolean => {
      if (terminado) return true;
      const cn = extraerCN(texto);
      if (cn) {
        terminado = true;
        parar();
        navigator.vibrate?.(80);
        onCNRef.current(cn);
        return true;
      }
      setEstado({ tipo: "escaneando", ultimoNoValido: texto.slice(0, 40) });
      return false;
    };

    (async () => {
      try {
        // Resolución alta: los DataMatrix de las cajas son muy pequeños.
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });
        if (cancelado || !videoRef.current) return parar();

        // Enfoque continuo si el móvil lo permite (no todos).
        const pista = stream.getVideoTracks()[0];
        try {
          await pista.applyConstraints({
            advanced: [{ focusMode: "continuous" } as MediaTrackConstraintSet],
          });
        } catch {
          /* sin soporte: se ignora */
        }

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play().catch(() => {});
        if (cancelado) return parar();

        const ajustes = pista.getSettings();
        const resolucion = ajustes.width ? `${ajustes.width}×${ajustes.height}` : "";

        // 1) Detector nativo del navegador (Chrome Android, Safari reciente): rápido y fiable.
        const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
        const deseados = ["data_matrix", "ean_13", "code_39", "code_128"];
        const soportados = Detector ? await Detector.getSupportedFormats().catch(() => []) : [];
        const formatos = deseados.filter((f) => soportados.includes(f));

        if (Detector && formatos.includes("data_matrix")) {
          setMotor(`nativo · ${resolucion}`);
          setEstado((e) => (e.tipo === "iniciando" ? { tipo: "escaneando" } : e));
          const detector = new Detector({ formats: formatos });
          const bucle = async () => {
            if (cancelado || terminado) return;
            try {
              if (video.readyState >= 2) {
                const codigos = await detector.detect(video);
                for (const c of codigos) if (procesar(c.rawValue)) return;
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
          if (resultado) procesar(resultado.getText());
        });
        if (cancelado) return parar();
        setEstado((e) => (e.tipo === "iniciando" ? { tipo: "escaneando" } : e));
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
          <Button variant="secondary" size="lg" onClick={onCerrar}>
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
          <div className="flex flex-col gap-1 p-4 pb-8 text-center text-sm">
            <p>Acerca el DataMatrix (cuadradito) o el código de barras al recuadro, a unos 10-15 cm.</p>
            {estado.tipo === "escaneando" && estado.ultimoNoValido && (
              <p className="text-amber-300">
                Leído «{estado.ultimoNoValido}», pero no contiene un CN. Prueba con otro código de la caja.
              </p>
            )}
            {motor && <p className="text-xs opacity-50">Lector {motor}</p>}
          </div>
        </>
      )}
    </div>
  );
}
