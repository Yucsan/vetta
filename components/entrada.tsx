"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Crown, Lock, PawPrint, Pill, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { CLAVE_DEMO, NOMBRE_PERFIL, guardarPerfil, type Perfil } from "@/lib/perfil";
import { DUENO_DEMO, useAlertas } from "@/lib/premium";

const OPCIONES: { perfil: Perfil; titulo: string; texto: string; icono: typeof PawPrint }[] = [
  { perfil: "propietario", titulo: "Soy dueño de mascota", texto: "Comprueba comida y medicamentos", icono: PawPrint },
  { perfil: "premium", titulo: "Dueño Plus", texto: "Tu mascota, guía de cuidados y tu veterinario", icono: Crown },
  { perfil: "farmaceutico", titulo: "Soy farmacéutico", texto: "Ficha técnica de CIMA y CIMA Vet", icono: Pill },
  { perfil: "veterinario", titulo: "Soy veterinario", texto: "Ficha técnica, pacientes y urgencias", icono: Stethoscope },
];

/** Pantalla de entrada (login ficticio de la demo). */
export function Entrada() {
  const [pidiendo, setPidiendo] = useState<Perfil | null>(null);
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState(false);
  const pendientes = useAlertas().filter((a) => a.estado === "pendiente").length;

  function elegir(p: Perfil) {
    if (p === "propietario") return guardarPerfil(p);
    setPidiendo(p);
    setUsuario(p === "premium" ? DUENO_DEMO.usuario : "");
    setClave("");
    setError(false);
  }

  function entrar(e: FormEvent) {
    e.preventDefault();
    if (clave.trim() === CLAVE_DEMO && pidiendo) guardarPerfil(pidiendo);
    else setError(true);
  }

  const campo =
    "h-12 rounded-xl border border-border bg-background px-4 text-base outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20";

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pt-6 pb-6">
      <Logo className="px-1 text-3xl" />
      <div className="px-1">
        <h1 className="text-[min(24px,6.4vw)] leading-tight font-bold tracking-[-0.03em] whitespace-nowrap">¿Es seguro para tu mascota?</h1>
        <p className="mt-1 text-muted-foreground">Elige cómo quieres entrar.</p>
      </div>

      {!pidiendo ? (
        <div className="flex flex-col gap-2.5">
          {OPCIONES.map(({ perfil, titulo, texto, icono: Icono }) => (
            <button
              key={perfil}
              type="button"
              onClick={() => elegir(perfil)}
              className={`flex items-center gap-4 rounded-[18px] bg-card px-4 py-3 text-left transition-colors hover:bg-muted/60 ${
                perfil === "premium" ? "ring-2 ring-primary/40" : ""
              }`}
            >
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <Icono className="size-5" />
                {perfil === "veterinario" && pendientes > 0 && (
                  <span
                    className="absolute -top-2 -right-2 flex size-6 animate-pulse items-center justify-center rounded-full bg-destructive text-xs font-bold text-white ring-2 ring-card"
                    aria-label={`${pendientes} urgencia pendiente`}
                  >
                    {pendientes}
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-semibold">
                  {titulo}
                  {perfil === "premium" && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                      Plus
                    </span>
                  )}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {perfil === "veterinario" && pendientes > 0 ? (
                    <span className="font-semibold text-destructive">
                      {pendientes === 1 ? "1 urgencia pendiente" : `${pendientes} urgencias pendientes`}
                    </span>
                  ) : (
                    texto
                  )}
                </span>
              </span>
              {perfil !== "propietario" && <Lock className="size-4 shrink-0 text-muted-foreground" aria-label="Con clave" />}
            </button>
          ))}
        </div>
      ) : (
        <form onSubmit={entrar} className="flex flex-col gap-3 rounded-[18px] bg-card p-4">
          <button type="button" onClick={() => setPidiendo(null)} className="flex w-fit items-center gap-1 text-sm text-muted-foreground">
            <ArrowLeft className="size-4" /> Volver
          </button>
          {pidiendo === "premium" && (
            <>
              <label htmlFor="usuario" className="font-semibold">
                Usuario
              </label>
              <input
                id="usuario"
                autoComplete="off"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                className={campo}
              />
            </>
          )}
          <label htmlFor="clave" className="font-semibold">
            Clave de acceso · {pidiendo === "premium" ? "Dueño Plus" : NOMBRE_PERFIL[pidiendo]}
          </label>
          <input
            id="clave"
            type="password"
            inputMode="numeric"
            autoFocus
            value={clave}
            onChange={(e) => {
              setClave(e.target.value);
              setError(false);
            }}
            className={`${campo} tracking-widest`}
            aria-invalid={error}
          />
          {error && (
            <p className="text-sm text-destructive" role="alert">
              Clave incorrecta.
            </p>
          )}
          <Button type="submit" size="lg" className="h-12 text-base" disabled={!clave.trim()}>
            Entrar
          </Button>
          <p className="text-xs text-muted-foreground">
            {pidiendo === "premium" ? "Acceso que te da tu clínica veterinaria. " : ""}Acceso de demostración.
          </p>
        </form>
      )}
    </main>
  );
}
