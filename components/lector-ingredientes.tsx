"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Camera, LoaderCircle, Search } from "lucide-react";
import type { RespuestaIngredientes } from "@/app/api/ingredientes/route";
import { Button } from "@/components/ui/button";
import type { ProgresoOCR } from "@/lib/ocr";

type Estado =
  | { tipo: "inicio" }
  | { tipo: "leyendo"; progreso: ProgresoOCR }
  | { tipo: "editando" }
  | { tipo: "analizando" }
  | { tipo: "error"; mensaje: string };

/**
 * Foto de la lista de ingredientes → OCR en el móvil → el usuario corrige → análisis.
 * No guarda nada en la base de datos.
 */
export function LectorIngredientes({
  ean,
  onAnalizado,
}: {
  ean: string;
  onAnalizado: (texto: string, r: RespuestaIngredientes) => void;
}) {
  const fotoRef = useRef<HTMLInputElement>(null);
  const [estado, setEstado] = useState<Estado>({ tipo: "inicio" });
  const [texto, setTexto] = useState("");

  async function alElegirFoto(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0];
    e.target.value = "";
    if (!archivo) return;
    setEstado({ tipo: "leyendo", progreso: { fase: "Preparando la foto", porcentaje: 0 } });
    try {
      const { leerTextoDeFoto } = await import("@/lib/ocr");
      const leido = await leerTextoDeFoto(archivo, (progreso) => setEstado({ tipo: "leyendo", progreso }));
      if (!leido) {
        setEstado({ tipo: "error", mensaje: "No hemos podido leer texto. Haz la foto más cerca, recta y con buena luz." });
        return;
      }
      setTexto(leido);
      setEstado({ tipo: "editando" });
    } catch (err) {
      console.error("[ocr]", err);
      setEstado({
        tipo: "error",
        mensaje: "No pudimos leer la foto. Comprueba tu conexión (la primera vez descarga el lector) e inténtalo de nuevo.",
      });
    }
  }

  async function analizar() {
    if (!texto.trim()) return;
    setEstado({ tipo: "analizando" });
    try {
      const res = await fetch("/api/ingredientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ean, texto }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      onAnalizado(texto, (await res.json()) as RespuestaIngredientes);
      setEstado({ tipo: "inicio" });
    } catch (err) {
      console.error("[ingredientes]", err);
      setEstado({ tipo: "error", mensaje: "No pudimos analizar los ingredientes. Inténtalo de nuevo." });
    }
  }

  const ocupado = estado.tipo === "leyendo" || estado.tipo === "analizando";

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={fotoRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={alElegirFoto}
      />

      {estado.tipo !== "editando" && (
        <Button size="lg" className="h-12 text-base" disabled={ocupado} onClick={() => fotoRef.current?.click()}>
          {estado.tipo === "leyendo" ? <LoaderCircle className="size-5 animate-spin" /> : <Camera className="size-5" />}
          {estado.tipo === "leyendo" ? "Leyendo…" : "Fotografiar ingredientes"}
        </Button>
      )}

      {estado.tipo === "leyendo" && (
        <div className="flex flex-col gap-1" role="status">
          <p className="text-sm text-muted-foreground">
            {estado.progreso.fase}… {estado.progreso.porcentaje > 0 && `${estado.progreso.porcentaje}%`}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-primary transition-all" style={{ width: `${estado.progreso.porcentaje}%` }} />
          </div>
        </div>
      )}

      {(estado.tipo === "editando" || estado.tipo === "analizando") && (
        <>
          <label htmlFor="texto-ingredientes" className="text-sm font-medium">
            Revisa el texto leído y corrige lo que esté mal:
          </label>
          <textarea
            id="texto-ingredientes"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={6}
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            disabled={estado.tipo === "analizando"}
          />
          <div className="flex gap-2">
            <Button size="lg" className="h-12 flex-1 text-base" onClick={analizar} disabled={!texto.trim() || ocupado}>
              {estado.tipo === "analizando" ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <Search className="size-5" />
              )}
              Analizar ingredientes
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12"
              disabled={ocupado}
              onClick={() => fotoRef.current?.click()}
              aria-label="Repetir foto"
            >
              <Camera className="size-5" />
            </Button>
          </div>
        </>
      )}

      {estado.tipo === "error" && (
        <p className="text-sm text-destructive" role="alert">
          {estado.mensaje}
        </p>
      )}
    </div>
  );
}
