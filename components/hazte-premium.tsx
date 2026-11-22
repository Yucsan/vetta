"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, CreditCard, Crown, Lock, ShieldCheck, Siren, Stethoscope, UserPlus } from "lucide-react";

const PRECIO = "3 €/mes";

/** Tarjeta "Vetta Plus" para el dueño gratis (solo maquetada para la demo). */
export function HaztePremium() {
  const [info, setInfo] = useState(false);
  const [pago, setPago] = useState(false);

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
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Tienes 3 formas de conseguirlo:</p>
          <Opcion Icono={Stethoscope} titulo="Te lo da tu veterinario">
            Si tu clínica trabaja con Vetta, te da tu usuario y clave en la próxima visita.
          </Opcion>
          <Opcion Icono={ShieldCheck} titulo="Te lo da tu aseguradora">
            Si tu seguro de mascotas incluye Vetta Plus, pídeles tu acceso.
          </Opcion>
          <Opcion Icono={UserPlus} titulo={`Afíliate por ${PRECIO}`}>
            Te conectamos con los veterinarios afiliados a Vetta.
          </Opcion>
          <button type="button" onClick={() => setPago(true)} className="mt-1 h-12 rounded-xl bg-primary font-semibold text-white">
            Afiliarme por {PRECIO}
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setInfo(true)} className="h-11 rounded-xl bg-primary font-semibold text-white">
          ¿Cómo lo consigo?
        </button>
      )}

      {pago && <PagoDemo onCerrar={() => setPago(false)} />}
    </section>
  );
}

function Opcion({ Icono, titulo, children }: { Icono: typeof Crown; titulo: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-xl bg-background p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        <Icono className="size-5" />
      </span>
      <div className="text-sm">
        <b className="block">{titulo}</b>
        <span className="text-muted-foreground">{children}</span>
      </div>
    </div>
  );
}

/** Pasarela de pago MAQUETADA: no cobra, no guarda ni envía nada. */
function PagoDemo({ onCerrar }: { onCerrar: () => void }) {
  const [pulsado, setPulsado] = useState(false);

  useEffect(() => {
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = previo;
    };
  }, []);

  const campo = "h-12 w-full rounded-xl border bg-muted/40 px-4 text-base text-muted-foreground";

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pago-titulo" className="fixed inset-0 z-40 overflow-y-auto bg-background">
      <div className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-4 pt-4 pb-10">
        <button type="button" onClick={onCerrar} className="flex w-fit items-center gap-1 py-2 pr-3 text-[15px] font-medium text-muted-foreground">
          <ArrowLeft className="size-5" /> Volver
        </button>

        <h1 id="pago-titulo" className="px-1 text-[26px] leading-tight font-bold tracking-[-0.03em]">
          Afíliate a Vetta Plus
        </h1>

        <div className="rounded-xl bg-[#FFF1E0] px-4 py-2.5 text-center text-sm font-semibold text-[#B25000]">
          Demostración: no se cobra nada
        </div>

        <div className="flex flex-col gap-2 rounded-[18px] bg-card p-4">
          <div className="flex items-baseline justify-between">
            <b className="flex items-center gap-2 text-lg">
              <Crown className="size-5 text-primary" /> Vetta Plus
            </b>
            <span className="text-lg font-bold">{PRECIO}</span>
          </div>
          <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
            <li>✓ Guía de cuidados de tu mascota</li>
            <li>✓ Botón de emergencia</li>
            <li>✓ Conexión con veterinarios afiliados a Vetta</li>
          </ul>
          <p className="text-xs text-muted-foreground">Cancela cuando quieras.</p>
        </div>

        <div className="flex flex-col gap-3 rounded-[18px] bg-card p-4">
          <b className="flex items-center gap-2">
            <CreditCard className="size-5 text-muted-foreground" /> Pago con tarjeta
          </b>
          <input disabled aria-label="Número de tarjeta" placeholder="Número de tarjeta" className={campo} />
          <div className="flex gap-2">
            <input disabled aria-label="Caducidad" placeholder="MM/AA" className={campo} />
            <input disabled aria-label="CVC" placeholder="CVC" className={campo} />
          </div>
          <input disabled aria-label="Titular" placeholder="Nombre del titular" className={campo} />

          {pulsado ? (
            <p className="rounded-xl bg-secondary p-3 text-center text-sm font-semibold text-secondary-foreground" role="status">
              Pago de demostración: aquí se completaría el pago.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setPulsado(true)}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-white"
            >
              <Lock className="size-4" /> Pagar {PRECIO}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
