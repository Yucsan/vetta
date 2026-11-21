"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PUNTO_COLOR } from "@/components/colores";
import { NOMBRE_CATEGORIA, buscar, colorDeNivel, type Ficha } from "@/lib/catalogo";
import { cn } from "@/lib/utils";

const EJEMPLOS = ["chocolate", "paracetamol", "uvas", "Advantix"];

/** Búsqueda por texto en comida, botiquín, principios activos, productos veterinarios y complementos. */
export function Buscador({ onSeleccionar }: { onSeleccionar: (f: Ficha) => void }) {
  const [texto, setTexto] = useState("");
  const resultados = useMemo(() => buscar(texto), [texto]);
  const buscando = texto.trim().length >= 2;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Comida, medicamento, pipeta…"
          aria-label="Buscar un alimento o medicamento"
          autoComplete="off"
          className="h-14 w-full rounded-2xl border border-border bg-card pr-11 pl-12 text-base outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {texto && (
          <button
            type="button"
            onClick={() => setTexto("")}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground hover:bg-muted"
            aria-label="Borrar búsqueda"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {!buscando && (
        <div className="flex flex-wrap gap-2 px-1">
          {EJEMPLOS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setTexto(e)}
              className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      {buscando && (
        <ul className="overflow-hidden rounded-[18px] bg-card" role="listbox" aria-label="Resultados">
          {resultados.length === 0 ? (
            <li className="p-4 text-sm text-muted-foreground">
              No encontramos «{texto.trim()}». Prueba con otro nombre o escanea el envase.
            </li>
          ) : (
            resultados.map((f) => (
              <li key={f.id} className="border-b border-border last:border-0">
                <button
                  type="button"
                  onClick={() => onSeleccionar(f)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/60"
                  role="option"
                  aria-selected={false}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{f.nombre}</p>
                    <p className="text-xs text-muted-foreground">{NOMBRE_CATEGORIA[f.categoria]}</p>
                  </div>
                  <Puntos ficha={f} />
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

function Puntos({ ficha }: { ficha: Ficha }) {
  return (
    <span className="flex shrink-0 gap-2 text-xs text-muted-foreground">
      {(["perro", "gato"] as const).map((e) => (
        <span key={e} className="flex items-center gap-1">
          <span className={cn("inline-block size-2.5 rounded-full", PUNTO_COLOR[colorDeNivel(ficha[e].nivel, ficha.revisado)])} />
          {e === "perro" ? "Perro" : "Gato"}
        </span>
      ))}
    </span>
  );
}
