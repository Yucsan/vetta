"use client";

import { useState } from "react";
import { CircleCheck, Clock, Phone, Siren, XCircle } from "lucide-react";
import guia from "@/data/guia.json";
import { CLINICA_DEMO, MASCOTA_DEMO, crearAlerta, hora, useAlertas } from "@/lib/premium";

type Alarma = { alarmaIntro: string; alarma: string[][] };
const A = (guia as unknown as Record<"perro" | "gato", Alarma>)[MASCOTA_DEMO.especie];

/** Pantalla "Emergencia" del dueño premium: avisa a su clínica (DEMO, sin envío real). */
export function Emergencia() {
  const alertas = useAlertas();
  const ultima = alertas[0];
  const [motivo, setMotivo] = useState("");
  const [detalle, setDetalle] = useState("");
  const [nueva, setNueva] = useState(false);

  const mostrarEstado = ultima && !nueva;

  return (
    <div className="flex flex-col gap-3">
      <h1 className="px-1 text-[30px] leading-tight font-bold tracking-[-0.03em] text-destructive">Emergencia</h1>

      <div className="flex items-center gap-3 rounded-[18px] bg-card p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl">🐶</span>
        <div className="min-w-0 flex-1">
          <b className="block">{MASCOTA_DEMO.nombre}</b>
          <span className="block text-sm text-muted-foreground">
            Perra · {MASCOTA_DEMO.edad} · {MASCOTA_DEMO.peso}
          </span>
          <span className="block text-xs text-muted-foreground">
            {CLINICA_DEMO.nombre} · {CLINICA_DEMO.veterinario}
          </span>
        </div>
      </div>

      {mostrarEstado ? (
        <EstadoAlerta
          estado={ultima.estado}
          motivo={ultima.motivo}
          detalle={ultima.detalle}
          creada={ultima.creada}
          respondida={ultima.respondida}
          onNueva={() => {
            setNueva(true);
            setMotivo("");
            setDetalle("");
          }}
        />
      ) : (
        <form
          className="flex flex-col gap-3 rounded-[18px] bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault();
            crearAlerta(motivo || "Otro", detalle.trim());
            setNueva(false);
            window.scrollTo(0, 0);
          }}
        >
          <p className="font-semibold">¿Qué le pasa a {MASCOTA_DEMO.nombre}?</p>
          <div className="flex flex-wrap gap-2">
            {[...A.alarma.map(([t]) => t), "Otro"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMotivo(t)}
                className={`rounded-full border px-3 py-1.5 text-left text-sm font-medium ${
                  motivo === t ? "border-destructive bg-destructive text-white" : "border-border bg-background"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <label htmlFor="detalle" className="text-sm font-semibold">
            Cuéntaselo a tu veterinario
          </label>
          <textarea
            id="detalle"
            rows={3}
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            placeholder="Ej.: se ha comido media tableta de chocolate hace 20 minutos"
            className="rounded-xl border border-border bg-background px-4 py-3 text-base outline-none focus-visible:border-destructive focus-visible:ring-3 focus-visible:ring-destructive/20"
          />
          <button
            type="submit"
            disabled={!motivo && !detalle.trim()}
            className="flex h-14 items-center justify-center gap-2 rounded-[14px] bg-destructive text-base font-semibold text-white disabled:opacity-50"
          >
            <Siren className="size-5" /> Avisar a mi veterinario
          </button>
          {ultima && (
            <button type="button" onClick={() => setNueva(false)} className="text-sm text-muted-foreground">
              Ver el último aviso
            </button>
          )}
        </form>
      )}

      <a
        href={`tel:${CLINICA_DEMO.telefono.replace(/\s/g, "")}`}
        className="flex h-12 items-center justify-center gap-2 rounded-[14px] border-2 border-destructive bg-card font-semibold text-destructive"
      >
        <Phone className="size-5" /> Llamar a la clínica
      </a>

      <div className="mt-2 px-1">
        <h2 className="text-lg font-semibold">Señales de alarma</h2>
        <p className="text-sm text-muted-foreground">{A.alarmaIntro}</p>
      </div>
      <div className="overflow-hidden rounded-[18px] bg-card">
        {A.alarma.map(([t, x]) => (
          <div key={t} className="flex gap-3 border-b border-muted/60 px-4 py-3 last:border-b-0">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-destructive" />
            <div>
              <b className="block text-[15px] font-semibold">{t}</b>
              {x && <p className="text-sm text-muted-foreground">{x}</p>}
            </div>
          </div>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Si no localizas a tu veterinario, acude a una clínica de urgencias 24 horas.
      </p>
    </div>
  );
}

function EstadoAlerta({
  estado,
  motivo,
  detalle,
  creada,
  respondida,
  onNueva,
}: {
  estado: "pendiente" | "aceptada" | "rechazada";
  motivo: string;
  detalle: string;
  creada: number;
  respondida?: number;
  onNueva: () => void;
}) {
  const estilo = {
    pendiente: { caja: "bg-[#FFF1E0] text-[#B25000]", Icono: Clock, titulo: "Aviso enviado", texto: `Esperando respuesta de ${CLINICA_DEMO.veterinario}…` },
    aceptada: {
      caja: "bg-secondary text-secondary-foreground",
      Icono: CircleCheck,
      titulo: "Puedes ir ya: te atienden",
      texto: `${CLINICA_DEMO.veterinario} ha aceptado la urgencia. Te esperan en ${CLINICA_DEMO.nombre}. Lleva el envase de lo que haya comido.`,
    },
    rechazada: {
      caja: "bg-[#FFE5E8] text-destructive",
      Icono: XCircle,
      titulo: "La clínica no puede atenderte ahora",
      texto: "Llama a la clínica o acude a una clínica de urgencias 24 horas.",
    },
  }[estado];
  const { Icono } = estilo;

  return (
    <div className="flex flex-col gap-3 rounded-[18px] bg-card p-4" role="status">
      <div className={`flex items-start gap-3 rounded-xl p-3 ${estilo.caja}`}>
        <Icono className={`mt-0.5 size-6 shrink-0 ${estado === "pendiente" ? "animate-pulse" : ""}`} />
        <div>
          <b className="block text-base">{estilo.titulo}</b>
          <p className="text-sm">{estilo.texto}</p>
        </div>
      </div>
      <div className="text-sm">
        <p>
          <span className="text-muted-foreground">Motivo:</span> <b>{motivo}</b>
        </p>
        {detalle && <p className="text-muted-foreground">«{detalle}»</p>}
        <p className="mt-1 text-xs text-muted-foreground">
          Enviado a las {hora(creada)}
          {respondida ? ` · respondido a las ${hora(respondida)}` : ""}
        </p>
      </div>
      <button type="button" onClick={onNueva} className="text-sm font-semibold text-destructive">
        Enviar otro aviso
      </button>
    </div>
  );
}
