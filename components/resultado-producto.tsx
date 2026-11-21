import { ArrowLeft, Cat, Dog, PackageSearch, TriangleAlert } from "lucide-react";
import type { RespuestaProducto } from "@/app/api/producto/route";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Productos que no son medicamento: nunca hay veredicto de "seguro".
// Siempre ámbar + lo que sepamos (nombre, foto, ingredientes, avisos).
export function ResultadoProducto({ datos, onVolver }: { datos: RespuestaProducto; onVolver: () => void }) {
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
          <CardTitle className="text-lg leading-snug">
            {datos.nombre ?? (datos.encontrado ? "Producto sin nombre" : "Producto no registrado")}
          </CardTitle>
          {datos.marca && <CardDescription>{datos.marca}</CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {datos.imagen && (
            // Imagen externa de Open Pet Food Facts (no optimizada a propósito).
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={datos.imagen}
              alt={datos.nombre ?? "Producto"}
              className="mx-auto max-h-48 rounded-lg object-contain"
            />
          )}

          <div className="flex flex-col gap-2 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-amber-950 dark:bg-amber-950 dark:text-amber-100" role="status">
            <div className="flex items-center gap-3">
              <TriangleAlert className="size-10 shrink-0" strokeWidth={2.25} aria-hidden />
              <div>
                <p className="flex items-center gap-1.5 text-sm font-medium uppercase tracking-wide opacity-80">
                  <Dog className="size-4" aria-hidden /> Perro · <Cat className="size-4" aria-hidden /> Gato
                </p>
                <p className="text-lg font-bold leading-tight">Revisa la etiqueta</p>
                <p className="text-sm opacity-80">
                  {datos.ingredientes
                    ? "Aún no evaluamos piensos ni snacks. Te mostramos sus ingredientes."
                    : "Aún no tenemos los ingredientes de este producto."}
                </p>
              </div>
            </div>
            {datos.avisos.map((a) => (
              <p key={a.ingrediente} className="flex items-start gap-1.5 rounded-lg bg-white/60 p-2 text-sm dark:bg-black/20">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  Contiene <strong>{a.ingrediente}</strong>, tóxico para{" "}
                  {a.perro && a.gato ? "perros y gatos" : a.perro ? "perros" : "gatos"} según la dosis.
                </span>
              </p>
            ))}
          </div>
        </CardContent>
      </Card>

      {datos.ingredientes ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ingredientes</CardTitle>
            <CardDescription>Fuente: Open Pet Food Facts (datos colaborativos).</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{datos.ingredientes}</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex items-start gap-3">
            <PackageSearch className="mt-0.5 size-6 shrink-0 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {datos.encontrado
                ? "Este producto está en Open Pet Food Facts, pero sin lista de ingredientes."
                : "Este producto no está en ninguna base de datos abierta."}{" "}
              Pronto Vetta evaluará también piensos y snacks.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
