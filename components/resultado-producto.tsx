import { ArrowLeft, PackageSearch } from "lucide-react";
import type { RespuestaProducto } from "@/app/api/producto/route";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Semaforo } from "@/components/semaforo";

// Productos que no son medicamento: mismas reglas que los medicamentos
// (verde solo con revisión veterinaria). Mostramos lo que sepamos.
export function ResultadoProducto({ datos, onVolver }: { datos: RespuestaProducto; onVolver: () => void }) {
  const titulo = datos.nombre ?? (datos.encontrado ? "Producto sin nombre" : "Producto no registrado");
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
          <Semaforo especie="perro" resultado={datos.evaluacion.perro} />
          <Semaforo especie="gato" resultado={datos.evaluacion.gato} />
        </CardContent>
      </Card>

      {datos.ingredientes ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ingredientes</CardTitle>
            <CardDescription>
              {datos.fuenteIngredientes === "vetta"
                ? `Datos de Vetta, copiados del envase${datos.revisado ? " y revisados por veterinario" : " (pendiente de revisión veterinaria)"}.`
                : "Fuente: Open Pet Food Facts (datos colaborativos)."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <p className="text-sm">{datos.ingredientes}</p>
            {datos.notas && <p className="text-xs text-muted-foreground">{datos.notas}</p>}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex items-start gap-3">
            <PackageSearch className="mt-0.5 size-6 shrink-0 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {datos.encontrado
                ? "Tenemos este producto, pero aún sin lista de ingredientes. Revisa la etiqueta."
                : "Este producto no está en ninguna base de datos abierta. Revisa la etiqueta."}{" "}
              Pronto Vetta evaluará también piensos y snacks.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
