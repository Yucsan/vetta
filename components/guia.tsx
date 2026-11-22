"use client";

import { useEffect, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import guia from "@/data/guia.json";
import { MASCOTA_DEMO } from "@/lib/premium";

// Guía de cuidados premium (contenido del equipo, revisado por Jesús: no cambiar textos).
type Especie = "perro" | "gato";
type Item = { t: string; d: string; e?: string[]; k?: string };
type Seccion = { i: string; t: string; e: string[]; items: Item[] };
type Datos = { etapas: string[][]; secciones: Seccion[] };

const D = guia as unknown as Record<Especie, Datos>;
const CLAVE = "vetta_guia";

export function Guia({ onComprobar }: { onComprobar: () => void }) {
  const [sp, setSp] = useState<Especie>(MASCOTA_DEMO.especie);
  const [st, setSt] = useState<string>(MASCOTA_DEMO.etapa);
  const [abiertas, setAbiertas] = useState<Set<string>>(new Set());
  const [hecho, setHecho] = useState<Record<string, 1>>({});

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leer progreso guardado al montar
      setHecho(JSON.parse(localStorage.getItem(CLAVE) || "{}"));
    } catch {
      /* sin progreso guardado */
    }
  }, []);

  function marcar(k: string) {
    const n = { ...hecho };
    if (n[k]) delete n[k];
    else n[k] = 1;
    setHecho(n);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(n));
    } catch {
      /* sin almacenamiento */
    }
  }

  const d = D[sp];
  let total = 0;
  let hechos = 0;
  const secciones = d.secciones
    .filter((s) => s.e.includes(st))
    .map((s) => {
      const items = s.items
        .filter((it) => !it.e || it.e.includes(st))
        .map((it) => {
          const key = `${sp}|${s.t}|${it.t}`;
          const on = !!hecho[key];
          total++;
          if (on) hechos++;
          return { ...it, key, on };
        });
      return { ...s, items, n: items.filter((i) => i.on).length };
    });

  return (
    <div className="flex flex-col gap-3">
      <h1 className="px-1 text-[30px] leading-tight font-bold tracking-[-0.03em]">Guía de cuidados</h1>
      <p className="-mt-2 px-1 text-sm text-muted-foreground">
        Para {MASCOTA_DEMO.nombre} · {MASCOTA_DEMO.edad}
      </p>

      <div className="flex rounded-xl bg-muted p-[3px]">
        {(["perro", "gato"] as const).map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => {
              setSp(e);
              setAbiertas(new Set());
            }}
            className={`flex-1 rounded-[9px] py-2 text-[15px] font-semibold ${sp === e ? "bg-card shadow-sm" : ""}`}
          >
            {e === "perro" ? "Perro" : "Gato"}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {d.etapas.map(([k, l]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSt(k)}
            className={`rounded-full border px-3.5 py-2 text-sm font-medium ${
              k === st ? "border-foreground bg-foreground text-background" : "border-border bg-card"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="rounded-[18px] bg-card p-4">
        <div className="mb-2.5 flex justify-between text-sm font-semibold">
          Tu progreso
          <span className="font-medium text-muted-foreground">
            {hechos} de {total}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <i className="block h-full rounded-full bg-primary transition-all" style={{ width: total ? `${(100 * hechos) / total}%` : 0 }} />
        </div>
      </div>

      {secciones.map((s) => {
        const abierta = abiertas.has(s.t);
        return (
          <div key={s.t} className="overflow-hidden rounded-[18px] bg-card">
            <button
              type="button"
              onClick={() => {
                const n = new Set(abiertas);
                if (abierta) n.delete(s.t);
                else n.add(s.t);
                setAbiertas(n);
              }}
              className="flex w-full items-center gap-3 px-4 py-4 text-left"
              aria-expanded={abierta}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-secondary text-lg">{s.i}</span>
              <span className="flex-1">
                <b className="block text-base font-semibold">{s.t}</b>
                <small className="text-[13px] text-muted-foreground">
                  {s.n} de {s.items.length} hechos
                </small>
              </span>
              <ChevronRight className={`size-5 text-muted-foreground/60 transition-transform ${abierta ? "rotate-90" : ""}`} />
            </button>
            {abierta && (
              <div className="border-t">
                {s.items.map((it) => (
                  <div key={it.key} className="flex gap-3 border-b border-muted/60 px-4 py-3.5 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => marcar(it.key)}
                      aria-label="Marcar como hecho"
                      aria-pressed={it.on}
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        it.on ? "border-primary bg-primary text-white" : "border-muted-foreground/40"
                      }`}
                    >
                      {it.on && <Check className="size-3.5" strokeWidth={3} />}
                    </button>
                    <div>
                      <b className={`block text-[15px] font-semibold ${it.on ? "text-muted-foreground line-through" : ""}`}>{it.t}</b>
                      <p className="text-sm leading-snug text-muted-foreground">{it.d}</p>
                      {it.k === "red" && (
                        <span className="mt-1.5 inline-block rounded-full bg-[#FFE5E8] px-2 py-0.5 text-[11px] font-semibold text-destructive">
                          Peligro
                        </span>
                      )}
                      {it.k === "amb" && (
                        <span className="mt-1.5 inline-block rounded-full bg-[#FFF1E0] px-2 py-0.5 text-[11px] font-semibold text-[#B25000]">
                          Importante
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={onComprobar}
        className="flex items-center justify-between rounded-[18px] bg-primary px-4 py-4 text-[15px] font-semibold text-white"
      >
        Comprueba un alimento o medicamento <span>→</span>
      </button>
      <p className="text-center text-xs leading-normal text-muted-foreground">
        Contenido revisado por un farmacéutico. No sustituye al veterinario: ante cualquier duda, consúltale.
      </p>
    </div>
  );
}
