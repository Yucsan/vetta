"use client";

import { useState } from "react";
import { ArrowLeft, PackageSearch } from "lucide-react";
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

  function alAnalizar(texto: string, r: RespuestaIngredientes) {
    setIngredientes(texto);
    setFuente("foto");
    setEvaluacion(r.evaluacion);
  }

  const titulo = datos.nombre ?? (datos.encontrado ? "Producto sin nombre" : "Producto no registrado");
  const descripcionFuente =
    fuente === "foto"
      ? "Leídos de tu foto (OCR). Pueden contener errores de lectura."
      : fuente === "vetta"
        ? `Datos de Vetta, copiados del envase${datos.revisado ? " y revisados por veterinario" : " (pendiente de revisión veterinaria)"}.`
        : "Fuente: Open Pet Food Facts (datos colaborativos).";

  return (
    <div className="flex flex-col gap-4">
      <Button variant="ghost" className="w-fit -ml-2" onClick={onVolver}>
        <ArrowLeft className="size-4" /> Nueva consulta
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">{datos.ean}</Badge>
            <Badge variant="outline">Producto para mascotas</Badge>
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
          <Semaforo especie="perro" resultado={evaluacion.perro} />
          <Semaforo especie="gato" resultado={evaluacion.gato} />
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
              <p className="text-xs text-muted-foreground">
                No se guarda: solo se analiza ahora. Si no aparece ningún aviso, no significa que sea seguro.
              </p>
            )}
            <LectorIngredientes ean={datos.ean} onAnalizado={alAnalizar} />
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
