"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ClipboardCheck, PackageSearch, Phone, TriangleAlert } from "lucide-react";
import type { RespuestaIngredientes } from "@/app/api/ingredientes/route";
import type { RespuestaProducto } from "@/app/api/producto/route";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LectorIngredientes } from "@/components/lector-ingredientes";
import { Semaforo } from "@/components/semaforo";

type Fuente = RespuestaProducto["fuenteIngredientes"] | "foto";

// Productos que no son medicamento: mismas reglas que los medicamentos
// (verde solo con revisión veterinaria). Mostramos lo que sepamos.
export function ResultadoProducto({ datos, onVolver }: { datos: RespuestaProducto; onVolver: () => void }) {
  const [ingredientes, setIngredientes] = useState(datos.ingredientes);
  const [fuente, setFuente] = useState<Fuente>(datos.fuenteIngredientes);
  const [evaluacion, setEvaluacion] = useState(datos.evaluacion);
  const [analisis, setAnalisis] = useState<RespuestaIngredientes | null>(null);
  const resultadoRef = useRef<HTMLDivElement>(null);

  function alAnalizar(texto: string, r: RespuestaIngredientes) {
    setIngredientes(texto);
    setFuente("foto");
    setEvaluacion(r.evaluacion);
    setAnalisis(r);
    // Llevamos al usuario al veredicto para que vea el resultado.
    requestAnimationFrame(() => resultadoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  const titulo = datos.nombre ?? (datos.encontrado ? "Producto sin nombre" : "Producto no registrado");
  const descripcionFuente =
    fuente === "foto"
      ? "Leídos de tu foto (OCR). Pueden contener errores de lectura."
      : fuente === "vetta"
        ? `Datos de Vetta, copiados del envase${datos.revisado ? " y revisados por veterinario" : " (pendiente de revisión veterinaria)"}.`
        : fuente === "openfoodfacts"
          ? "Fuente: Open Food Facts (datos colaborativos)."
          : "Fuente: Open Pet Food Facts (datos colaborativos).";
  const etiquetaTipo =
    datos.tipoProducto === "humano" ? "Alimento para personas" : datos.tipoProducto === "mascota" ? "Producto para mascotas" : "Producto sin identificar";
  const urgente = evaluacion.perro.urgencia || evaluacion.gato.urgencia;

  return (
    <div className="flex flex-col gap-4">
      <Button variant="ghost" className="w-fit -ml-2" onClick={onVolver}>
        <ArrowLeft className="size-4" /> Nueva consulta
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{datos.ean}</Badge>
            <Badge variant="outline">{etiquetaTipo}</Badge>
          </div>
          <CardTitle className="text-lg leading-snug">{titulo}</CardTitle>
          {datos.marca && <CardDescription>{datos.marca}</CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {datos.imagen && (
            // Imagen externa de Open Pet Food Facts (no optimizada a propósito).
            // eslint-disable-next-line @next/next/no-img-element
            <img src={datos.imagen} alt={titulo} className="mx-auto max-h-48 rounded-lg object-contain" />
          )}
          <div ref={resultadoRef} className="flex scroll-mt-4 flex-col gap-3">
            {analisis && <ResumenAnalisis analisis={analisis} />}
            <Semaforo especie="perro" resultado={evaluacion.perro} />
            <Semaforo especie="gato" resultado={evaluacion.gato} />
          </div>
          {urgente && (
            <a
              href="tel:"
              className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--vetta-rojo)] px-4 py-4 text-base font-semibold text-white"
            >
              <Phone className="size-5" /> Llama a tu veterinario
            </a>
          )}
          {datos.alimento && (
            <p className="px-1 text-xs text-muted-foreground">
              Según la ficha «{datos.alimento.nombre}» de Vetta{datos.alimento.revisado ? "" : " · Pendiente de revisión"}. Fuentes:{" "}
              {datos.alimento.fuentes.map((f) => f.nombre).join(" · ")}
            </p>
          )}
        </CardContent>
      </Card>

      {ingredientes ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ingredientes</CardTitle>
            <CardDescription>{descripcionFuente}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="whitespace-pre-line text-sm">{ingredientes}</p>
            {fuente === "vetta" && datos.notas && <p className="text-xs text-muted-foreground">{datos.notas}</p>}
            {fuente === "foto" && (
              <p className="text-xs text-muted-foreground">No se guarda: solo se analiza ahora.</p>
            )}
            {/* Con los ingredientes de nuestra tabla `productos` no hace falta foto; sí con datos colaborativos o tras otra foto. */}
            {datos.tipoProducto !== "humano" && fuente !== "vetta" && (
              <LectorIngredientes ean={datos.ean} onAnalizado={alAnalizar} />
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <PackageSearch className="mt-0.5 size-6 shrink-0 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                {datos.encontrado
                  ? "Tenemos este producto, pero aún sin lista de ingredientes."
                  : "Este producto no está en ninguna base de datos abierta."}{" "}
                Haz una foto de la lista de ingredientes del envase y la analizamos.
              </p>
            </div>
            <LectorIngredientes ean={datos.ean} onAnalizado={alAnalizar} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/** Resultado visible del análisis de la foto: siempre dice algo, haya avisos o no. */
function ResumenAnalisis({ analisis }: { analisis: RespuestaIngredientes }) {
  const n = analisis.avisos.length;
  if (!analisis.datosSeguridad) {
    return (
      <p className="rounded-lg bg-muted p-3 text-sm" role="status">
        Análisis hecho, pero no pudimos cargar la lista de ingredientes de riesgo. Consulta a tu farmacéutico o veterinario.
      </p>
    );
  }
  if (n > 0) {
    const lista = analisis.avisos
      .map((a) => `${a.ingrediente} (${a.perro && a.gato ? "perros y gatos" : a.perro ? "perros" : "gatos"})`)
      .join(", ");
    return (
      <div className="flex items-start gap-2 rounded-lg border-2 border-red-600 bg-red-50 p-3 text-sm text-red-900 dark:bg-red-950 dark:text-red-100" role="status">
        <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
        <p>
          <strong>Análisis de la foto:</strong> {n === 1 ? "hemos encontrado 1 ingrediente de riesgo" : `hemos encontrado ${n} ingredientes de riesgo`}: {lista}.
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-2 rounded-lg border bg-muted p-3 text-sm" role="status">
      <ClipboardCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
      <p>
        <strong>Análisis de la foto:</strong> no hemos encontrado ninguno de los {analisis.comprobados} ingredientes de
        riesgo de nuestra lista. <strong>Esto no significa que sea seguro</strong>: consulta a tu farmacéutico o veterinario.
      </p>
    </div>
  );
}
