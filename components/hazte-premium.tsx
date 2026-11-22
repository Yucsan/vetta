"use client";

import { useState } from "react";
import { BookOpen, Crown, Lock, Siren, Stethoscope } from "lucide-react";

/** Tarjeta "Vetta Premium" para el dueño gratis (solo maquetada para la demo). */
export function HaztePremium() {
  const [info, setInfo] = useState(false);

  return (
    <section className="flex flex-col gap-3 rounded-[18px] border-2 border-primary/30 bg-card p-4">
      <div className="flex items-center gap-2">
        <Crown className="size-5 text-primary" />
        <b className="text-lg">Vetta Plus</b>
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {[
          { Icono: BookOpen, t: "Guía de cuidados según la edad de tu mascota" },
          { Icono: Siren, t: "Botón de emergencia conectado con tu clínica" },
          { Icono: Stethoscope, t: "Tu veterinario te responde dentro de la app" },
        ].map(({ Icono, t }) => (
          <li key={t} className="flex items-center gap-2.5">
            <Icono className="size-4 shrink-0 text-muted-foreground" />
            {t}
            <Lock className="ml-auto size-3.5 shrink-0 text-muted-foreground" />
          </li>
        ))}
      </ul>
      {info ? (
        <p className="rounded-xl bg-secondary p-3 text-sm text-secondary-foreground">
          Vetta Plus te lo da tu clínica veterinaria. Pregunta en tu próxima visita y te enviarán tu usuario y clave.
        </p>
      ) : (
        <button type="button" onClick={() => setInfo(true)} className="h-11 rounded-xl bg-primary font-semibold text-white">
          ¿Cómo lo consigo?
        </button>
      )}
    </section>
  );
}
