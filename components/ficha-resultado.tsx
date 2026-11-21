"use client";

import { ArrowLeft, Cat, CircleCheck, CircleX, Dog, ExternalLink, Info, Phone, ShieldPlus, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CAJA, type ColorVetta } from "@/components/colores";
import {
  NOMBRE_CATEGORIA,
  TITULO_NIVEL,
  colorDeNivel,
  type Especie,
  type Ficha,
  type Nivel,
} from "@/lib/catalogo";
import { esProfesional, usePerfil } from "@/lib/perfil";
import { cn } from "@/lib/utils";

/** Fichas oficiales de medicamentos (AEMPS, EMA): el enlace solo para farmacéutico y veterinario. */
const esFichaOficial = (url: string) => /aemps\.es|europa\.eu/i.test(url);

const ICONO: Record<ColorVetta, typeof CircleCheck> = {
  verde: CircleCheck,
  azul: ShieldPlus,
  ambar: TriangleAlert,
  rojo: CircleX,
  gris: Info,
};

export function TarjetaNivel({
  especie,
  nivel,
  mensaje,
  revisado,
}: {
  especie: Especie;
  nivel: Nivel;
  mensaje: string;
  revisado: boolean | null;
}) {
  const color = colorDeNivel(nivel, revisado);
  const Icono = ICONO[color];
  const Animal = especie === "perro" ? Dog : Cat;
  return (
    <div className={cn("flex items-start gap-3 rounded-2xl border-2 p-4", CAJA[color])} role="status">
      <Icono className="mt-0.5 size-9 shrink-0" strokeWidth={2.25} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide opacity-80">
          <Animal className="size-4" aria-hidden /> {especie}
        </p>
        <p className="text-lg font-bold leading-tight">{TITULO_NIVEL[nivel]}</p>
        <p className="mt-0.5 text-[15px] leading-snug text-foreground">{mensaje}</p>
      </div>
    </div>
  );
}

function rango(min: number | null, max: number | null): string {
  if (min == null && max == null) return "";
  if (min == null) return `hasta ${max} kg`;
  if (max == null) return `más de ${min} kg`;
  return `${min}–${max} kg`;
}

export function FichaResultado({ ficha, onVolver }: { ficha: Ficha; onVolver: () => void }) {
  const urgente = ficha.urgencia.perro || ficha.urgencia.gato;
  const profesional = esProfesional(usePerfil());
  return (
    <div className="flex flex-col gap-3">
      <Button variant="ghost" className="w-fit -ml-2" onClick={onVolver}>
        <ArrowLeft className="size-4" /> Nueva consulta
      </Button>

      <div className="flex flex-col gap-3 rounded-[18px] bg-card p-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{NOMBRE_CATEGORIA[ficha.categoria]}</Badge>
          {ficha.revisado === false && (
            <Badge variant="outline" className="border-[var(--vetta-ambar)] text-[var(--vetta-ambar)]">
              Pendiente de revisión
            </Badge>
          )}
          {ficha.revisado === null && <Badge variant="outline">Dato oficial verificado</Badge>}
        </div>
        <h2 className="text-2xl font-bold leading-tight tracking-tight">{ficha.nombre}</h2>

        {ficha.noUsarEnGatos && (
          <p className="rounded-xl bg-[var(--vetta-rojo)] px-3 py-2 text-center text-sm font-bold uppercase tracking-wide text-white">
            No usar en gatos — puede ser mortal
          </p>
        )}

        <TarjetaNivel especie="perro" {...ficha.perro} revisado={ficha.revisado} />
        <TarjetaNivel especie="gato" {...ficha.gato} revisado={ficha.revisado} />

        {urgente && (
          <a
            href="tel:"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[var(--vetta-rojo)] px-4 py-4 text-base font-semibold text-white"
          >
            <Phone className="size-5" /> Llama a tu veterinario
          </a>
        )}
      </div>

      {ficha.principios && ficha.principios.length > 0 && (
        <div className="rounded-[18px] bg-card p-4">
          <p className="mb-1 font-semibold">Principios activos</p>
          <p className="text-sm text-muted-foreground">{ficha.principios.join(", ")}</p>
        </div>
      )}

      {ficha.presentaciones && ficha.presentaciones.length > 0 && (
        <div className="rounded-[18px] bg-card p-4">
          <p className="mb-2 font-semibold">Presentaciones</p>
          <ul className="flex flex-col divide-y divide-border">
            {ficha.presentaciones.map((p) => (
              <li key={p.nombre} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>{p.nombre}</span>
                <span className="shrink-0 text-muted-foreground">{rango(p.pesoMin, p.pesoMax)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">Elige siempre la presentación de la especie y del peso de tu mascota.</p>
        </div>
      )}

      {ficha.ingredientes && (
        <div className="rounded-[18px] bg-card p-4">
          <p className="mb-1 font-semibold">Ingredientes</p>
          <p className="text-sm text-muted-foreground">{ficha.ingredientes}</p>
        </div>
      )}

      {ficha.nota && (
        <p className="rounded-[18px] bg-card p-4 text-sm">
          <strong>Nota:</strong> {ficha.nota}
        </p>
      )}

      {ficha.fuentes.length > 0 && (
        <p className="px-1 text-xs leading-relaxed text-muted-foreground">
          Fuentes:{" "}
          {ficha.fuentes.map((f, i) => (
            <span key={f.nombre + i}>
              {i > 0 && " · "}
              {f.url && (profesional || !esFichaOficial(f.url)) ? (
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 underline underline-offset-2">
                  {f.nombre}
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              ) : (
                f.nombre
              )}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
