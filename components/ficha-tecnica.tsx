"use client";

import { useState } from "react";
import { ChevronDown, FileText } from "lucide-react";
import type { DatoEspecie, FichaTecnica as Ficha } from "@/lib/aemps";

// Ficha para farmacéuticos y veterinarios con datos de CIMA / CIMA Vet.
// Nunca muestra posología: para eso están la ficha técnica y el prospecto oficiales.

function Fila({ titulo, valor }: { titulo: string; valor: string | null | undefined }) {
  if (!valor) return null;
  return (
    <div className="flex flex-col gap-0.5 py-2">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{titulo}</dt>
      <dd className="text-sm">{valor}</dd>
    </div>
  );
}

function Lista({ titulo, datos, max = 6 }: { titulo: string; datos: DatoEspecie[]; max?: number }) {
  const [todo, setTodo] = useState(false);
  if (!datos.length) return null;
  const visibles = todo ? datos : datos.slice(0, max);
  return (
    <div className="py-2">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{titulo}</p>
      <ul className="mt-1 flex flex-col gap-1 text-sm">
        {visibles.map((d, i) => (
          <li key={i}>
            {d.especie && <span className="font-medium">{d.especie}: </span>}
            {d.texto}
            {d.extra && <span className="text-muted-foreground"> · {d.extra}</span>}
          </li>
        ))}
      </ul>
      {datos.length > max && (
        <button type="button" onClick={() => setTodo(!todo)} className="mt-1 flex items-center gap-1 text-sm font-semibold text-[var(--vetta-verde-osc)]">
          {todo ? "Ver menos" : `Ver las ${datos.length}`}
          <ChevronDown className={`size-4 transition-transform ${todo ? "rotate-180" : ""}`} />
        </button>
      )}
    </div>
  );
}

export function FichaTecnica({ ficha, fuente }: { ficha: Ficha; fuente: "cimavet" | "cima" }) {
  const composicion = ficha.composicion
    .map((c) => (c.cantidad ? `${c.nombre} (${c.cantidad})` : c.nombre))
    .join(", ");
  return (
    <div className="rounded-[18px] border-2 border-[var(--vetta-verde)] bg-card p-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-base font-bold">Ficha técnica</p>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
          {fuente === "cimavet" ? "CIMA Vet · AEMPS" : "CIMA · AEMPS"}
        </span>
      </div>
      <dl className="divide-y divide-border">
        <Fila titulo="Dispensación" valor={ficha.dispensacion} />
        <Fila titulo="Tipo" valor={ficha.tipo} />
        <Fila titulo="Laboratorio titular" valor={ficha.laboratorio} />
        <Fila titulo="Forma farmacéutica" valor={ficha.formas.join(", ")} />
        <Fila titulo="Vía de administración" valor={ficha.vias.join(", ")} />
        <Fila titulo="Composición (por unidad)" valor={composicion} />
        <Fila titulo="Excipientes" valor={ficha.excipientes.join(", ")} />
      </dl>
      <div className="divide-y divide-border border-t border-border">
        <Lista titulo="Indicaciones" datos={ficha.indicaciones} />
        <Lista titulo="Contraindicaciones" datos={ficha.contraindicaciones} />
        <Lista titulo="Reacciones adversas" datos={ficha.reaccionesAdversas} />
        <Lista titulo="Tiempos de espera" datos={ficha.tiemposEspera} />
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {ficha.fichaTecnicaUrl && (
          <a
            href={ficha.fichaTecnicaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
          >
            <FileText className="size-4" /> Ficha técnica oficial
          </a>
        )}
        {ficha.prospectoUrl && (
          <a
            href={ficha.prospectoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold"
          >
            <FileText className="size-4" /> Prospecto
          </a>
        )}
        <p className="text-xs text-muted-foreground">
          Posología y condiciones de uso: consulte la ficha técnica oficial. Vetta no indica dosis.
        </p>
      </div>
    </div>
  );
}
