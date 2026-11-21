"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Info, LoaderCircle, PackageX, ScanBarcode, Search, WifiOff, Phone } from "lucide-react";
import type { RespuestaError, RespuestaMedicamento } from "@/app/api/medicamento/route";
import type { RespuestaProducto } from "@/app/api/producto/route";
import { ResultadoProducto } from "@/components/resultado-producto";
import { clasificarCodigo } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Escaner } from "@/components/escaner";
import { FichaTecnica } from "@/components/ficha-tecnica";
import { esProfesional, usePerfil } from "@/lib/perfil";
import { PUNTO, Semaforo } from "@/components/semaforo";
import { cn } from "@/lib/utils";

type Estado =
  | { tipo: "inicio" }
  | { tipo: "cargando"; cn: string }
  | { tipo: "resultado"; datos: RespuestaMedicamento }
  | { tipo: "producto"; datos: RespuestaProducto }
  | { tipo: "error"; error: RespuestaError["error"]; mensaje: string };

/** encabezado: contenido que se muestra encima del escáner en la pantalla de inicio (p. ej. el buscador). */
export function Consulta({ encabezado }: { encabezado?: ReactNode }) {
  const [cn, setCn] = useState("");
  const [estado, setEstado] = useState<Estado>({ tipo: "inicio" });
  const [escaneando, setEscaneando] = useState(false);

  function alLeerCN(leido: string) {
    setEscaneando(false);
    setCn(leido);
    consultar(leido);
  }

  async function consultar(codigo: string) {
    const valor = codigo.trim();
    if (!valor) return;
    setEstado({ tipo: "cargando", cn: valor });
    const codigo2 = clasificarCodigo(valor);
    const esProducto = codigo2?.tipo === "producto";
    try {
      const res = await fetch(
        esProducto
          ? `/api/producto?ean=${codigo2.ean}`
          : `/api/medicamento?cn=${encodeURIComponent(valor)}`,
      );
      const json = await res.json();
      if (!res.ok) {
        const e = json as RespuestaError;
        setEstado({ tipo: "error", error: e.error ?? "red", mensaje: e.mensaje ?? "Error inesperado." });
        return;
      }
      setEstado(
        esProducto
          ? { tipo: "producto", datos: json as RespuestaProducto }
          : { tipo: "resultado", datos: json as RespuestaMedicamento },
      );
    } catch {
      setEstado({
        tipo: "error",
        error: "red",
        mensaje: "Sin conexión. Comprueba tu internet e inténtalo de nuevo.",
      });
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    consultar(cn);
  }

  function volver() {
    setEstado({ tipo: "inicio" });
    setCn("");
  }

  if (estado.tipo === "resultado") return <Resultado datos={estado.datos} onVolver={volver} />;
  if (estado.tipo === "producto") return <ResultadoProducto datos={estado.datos} onVolver={volver} />;

  const cargando = estado.tipo === "cargando";

  return (
    <div className="flex flex-col gap-4">
      {encabezado}
      <Card>
        <CardHeader>
          <CardTitle>O escanea el envase</CardTitle>
          <CardDescription>
            Medicamentos, pipetas, piensos… También puedes escribir el código nacional (CN) o el código de barras.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Button size="lg" className="h-12 text-base" disabled={cargando} onClick={() => setEscaneando(true)}>
            <ScanBarcode className="size-5" /> Escanear
          </Button>
          {escaneando && <Escaner onCN={alLeerCN} onCerrar={() => setEscaneando(false)} />}
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              value={cn}
              onChange={(e) => setCn(e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              placeholder="CN o código de barras"
              aria-label="Código nacional del medicamento"
              className="h-12 text-base"
              disabled={cargando}
            />
            <Button type="submit" size="lg" className="h-12 px-4" disabled={cargando || !cn.trim()}>
              {cargando ? <LoaderCircle className="size-5 animate-spin" /> : <Search className="size-5" />}
              <span className="sr-only sm:not-sr-only">Consultar</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      {cargando && (
        <p className="flex items-center justify-center gap-2 text-muted-foreground" role="status">
          <LoaderCircle className="size-4 animate-spin" /> Consultando la AEMPS…
        </p>
      )}

      {estado.tipo === "error" && <ErrorConsulta estado={estado} onReintentar={() => consultar(cn)} />}
    </div>
  );
}

function ErrorConsulta({
  estado,
  onReintentar,
}: {
  estado: Extract<Estado, { tipo: "error" }>;
  onReintentar: () => void;
}) {
  const Icono = estado.error === "red" ? WifiOff : estado.error === "no_encontrado" ? PackageX : Info;
  const titulo =
    estado.error === "red"
      ? "Error de conexión"
      : estado.error === "no_encontrado"
        ? "Medicamento no encontrado"
        : "Código no válido";
  return (
    <Card className="border-destructive/40" role="alert">
      <CardContent className="flex items-start gap-3">
        <Icono className="mt-0.5 size-6 shrink-0 text-destructive" />
        <div className="flex flex-col gap-2">
          <p className="font-semibold">{titulo}</p>
          <p className="text-sm text-muted-foreground">{estado.mensaje}</p>
          {estado.error === "no_encontrado" && (
            <p className="text-sm text-muted-foreground">
              Revisa el número: el CN tiene 6 dígitos y suele aparecer junto al código de barras.
            </p>
          )}
          {estado.error === "red" && (
            <Button variant="outline" size="sm" className="w-fit" onClick={onReintentar}>
              Reintentar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function Resultado({ datos, onVolver }: { datos: RespuestaMedicamento; onVolver: () => void }) {
  const profesional = esProfesional(usePerfil());
  const { evaluacion } = datos;
  const hayBorrador = evaluacion.perro.detalles.some((d) => d.encontrado && !d.encontrado.revisado);

  return (
    <div className="flex flex-col gap-4">
      <Button variant="ghost" className="w-fit -ml-2" onClick={onVolver}>
        <ArrowLeft className="size-4" /> Nueva consulta
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">CN {datos.cn}</Badge>
            <Badge variant="outline">
              {datos.fuente === "cimavet" ? "Medicamento veterinario" : "Medicamento de uso humano"}
            </Badge>
          </div>
          <CardTitle className="text-lg leading-snug">{datos.nombre}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {datos.productoVet?.noUsarEnGatos && (
            <p className="rounded-xl bg-[var(--vetta-rojo)] px-3 py-2 text-center text-sm font-bold uppercase tracking-wide text-white">
              No usar en gatos — puede ser mortal
            </p>
          )}
          <Semaforo especie="perro" resultado={evaluacion.perro} />
          <Semaforo especie="gato" resultado={evaluacion.gato} />
          {(evaluacion.perro.urgencia || evaluacion.gato.urgencia) && (
            <a
              href="tel:"
              className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--vetta-rojo)] px-4 py-4 text-base font-semibold text-white"
            >
              <Phone className="size-5" /> Llama a tu veterinario
            </a>
          )}

          {!datos.datosSeguridad && (
            <p className="rounded-lg bg-muted p-3 text-sm">
              No pudimos cargar la tabla de seguridad, por eso el resultado es «Consulta a tu farmacéutico o veterinario».
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Principios activos</CardTitle>
        </CardHeader>
        <CardContent>
          {datos.principiosActivos.length === 0 ? (
            <p className="text-sm text-muted-foreground">La AEMPS no indica principios activos.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {evaluacion.perro.detalles.map((d, i) => {
                const g = evaluacion.gato.detalles[i];
                return (
                  <li key={d.clave} className="flex flex-col gap-1">
                    <span className="font-medium capitalize">{d.clave}</span>
                    <span className="flex gap-4 text-sm text-muted-foreground">
                      <Punto color={d.color} texto="Perro" />
                      <Punto color={g.color} texto="Gato" />
                      {!d.encontrado && <span>· sin datos</span>}
                    </span>
                    {d.origen === "vetta" ? (
                      <span className="text-xs text-muted-foreground">
                        {d.encontrado?.nombre}: perro «{d.mensaje}» · gato «{g.mensaje}»
                      </span>
                    ) : (
                      d.encontrado?.notas && <span className="text-xs text-muted-foreground">{d.encontrado.notas}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {hayBorrador && (
            <p className="mt-3 text-xs text-muted-foreground">
              Pendiente de revisión por el farmacéutico de Vetta.
            </p>
          )}
        </CardContent>
      </Card>

      {datos.productoVet && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Presentaciones de {datos.productoVet.marca}</CardTitle>
            <CardDescription>Elige siempre la de la especie y el peso de tu mascota.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <ul className="flex flex-col divide-y divide-border">
              {datos.productoVet.presentaciones.map((p) => (
                <li key={p.nombre} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span>{p.nombre}</span>
                  <span className="shrink-0 text-muted-foreground">{rangoPeso(p.pesoMin, p.pesoMax)}</span>
                </li>
              ))}
            </ul>
            {datos.productoVet.nota && (
              <p className="text-sm">
                <strong>Nota:</strong> {datos.productoVet.nota}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {datos.especies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Especies de destino (ficha AEMPS)</CardTitle>
            <CardDescription>Dato informativo, no es un veredicto de seguridad.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {datos.especies.map((e) => (
              <Badge key={e} variant="outline">
                {e}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {profesional && datos.fichaTecnica && <FichaTecnica ficha={datos.fichaTecnica} fuente={datos.fuente} />}

      {!profesional && datos.fichaUrl && (
        <a
          href={datos.fichaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center text-sm text-muted-foreground underline underline-offset-4"
        >
          Ver ficha técnica en la AEMPS
        </a>
      )}
    </div>
  );
}

function rangoPeso(min: number | null, max: number | null): string {
  if (min == null && max == null) return "";
  if (min == null) return `hasta ${max} kg`;
  if (max == null) return `más de ${min} kg`;
  return `${min}–${max} kg`;
}

function Punto({ color, texto }: { color: keyof typeof PUNTO; texto: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("inline-block size-2.5 rounded-full", PUNTO[color])} aria-hidden />
      {texto}
    </span>
  );
}
