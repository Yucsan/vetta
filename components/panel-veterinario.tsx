"use client";

import { Check, Siren, X } from "lucide-react";
import { CLINICA_DEMO, DUENO_DEMO, MASCOTA_DEMO, hora, responderAlerta, useAlertas } from "@/lib/premium";

/** Panel del veterinario (DEMO): urgencias de sus clientes premium, y pacientes. */
export function PanelVeterinario() {
  const alertas = useAlertas();
  const pendientes = alertas.filter((a) => a.estado === "pendiente");
  const respondidas = alertas.filter((a) => a.estado !== "pendiente").slice(0, 3);

  return (
    <section id="urgencias" className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-semibold">Urgencias de tus pacientes</h2>
        <span className="text-xs text-muted-foreground">{CLINICA_DEMO.nombre}</span>
      </div>

      {pendientes.length === 0 && (
        <p className="rounded-[18px] bg-card p-4 text-sm text-muted-foreground">No hay urgencias pendientes.</p>
      )}

      {pendientes.map((a) => (
        <div key={a.id} className="flex flex-col gap-3 rounded-[18px] border-2 border-destructive bg-card p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 animate-pulse items-center justify-center rounded-full bg-destructive text-white">
              <Siren className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <b className="block">
                {a.mascota} · {a.motivo}
              </b>
              {a.detalle && <p className="text-sm">«{a.detalle}»</p>}
              <p className="mt-1 text-xs text-muted-foreground">
                {a.dueno} · Perra, {MASCOTA_DEMO.edad}, {MASCOTA_DEMO.peso} · {hora(a.creada)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => responderAlerta(a.id, "aceptada")}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-3 py-1.5 text-white"
            >
              <Check className="size-5 shrink-0" />
              <span className="flex flex-col items-start leading-tight">
                <span className="font-semibold">Aceptar</span>
                <span className="text-xs opacity-90">que venga</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => responderAlerta(a.id, "rechazada")}
              className="flex h-12 items-center justify-center gap-1 rounded-xl border px-3 text-sm font-semibold text-muted-foreground"
            >
              <X className="size-4" /> No puedo
            </button>
          </div>
        </div>
      ))}

      {respondidas.map((a) => (
        <div key={a.id} className="flex items-center justify-between rounded-[14px] bg-card px-4 py-3 text-sm">
          <span>
            {a.mascota} · {a.motivo}
          </span>
          <span className={a.estado === "aceptada" ? "font-semibold text-primary" : "text-muted-foreground"}>
            {a.estado === "aceptada" ? "Aceptada" : "Rechazada"} · {hora(a.respondida ?? a.creada)}
          </span>
        </div>
      ))}

      <h2 className="mt-2 px-1 text-lg font-semibold">Tus pacientes Plus</h2>
      <div className="flex items-center gap-3 rounded-[18px] bg-card p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-xl">🐶</span>
        <div className="flex-1">
          <b className="block">{MASCOTA_DEMO.nombre}</b>
          <span className="text-sm text-muted-foreground">
            {MASCOTA_DEMO.raza} · {MASCOTA_DEMO.edad} · {MASCOTA_DEMO.peso} · Dueña: {DUENO_DEMO.nombre}
          </span>
        </div>
      </div>
    </section>
  );
}
