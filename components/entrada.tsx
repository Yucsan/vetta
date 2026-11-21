"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Lock, PawPrint, Pill, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { CLAVE_DEMO, NOMBRE_PERFIL, guardarPerfil, type Perfil } from "@/lib/perfil";

const OPCIONES: { perfil: Perfil; titulo: string; texto: string; icono: typeof PawPrint }[] = [
  { perfil: "propietario", titulo: "Soy dueño de mascota", texto: "Comprueba comida y medicamentos", icono: PawPrint },
  { perfil: "farmaceutico", titulo: "Soy farmacéutico", texto: "Ficha técnica de CIMA y CIMA Vet", icono: Pill },
  { perfil: "veterinario", titulo: "Soy veterinario", texto: "Ficha técnica de CIMA y CIMA Vet", icono: Stethoscope },
];

/** Pantalla de entrada (login ficticio de la demo). */
export function Entrada() {
  const [pidiendo, setPidiendo] = useState<Perfil | null>(null);
  const [clave, setClave] = useState("");
  const [error, setError] = useState(false);

  function elegir(p: Perfil) {
    if (p === "propietario") return guardarPerfil(p);
    setPidiendo(p);
    setClave("");
    setError(false);
  }

  function entrar(e: FormEvent) {
    e.preventDefault();
    if (clave.trim() === CLAVE_DEMO && pidiendo) guardarPerfil(pidiendo);
    else setError(true);
  }

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-5 px-4 pt-10 pb-10">
      <Logo className="px-1 text-3xl" />
      <div className="px-1">
        <h1 className="text-[30px] leading-tight font-bold tracking-[-0.03em]">¿Es seguro para tu mascota?</h1>
        <p className="mt-1 text-muted-foreground">Elige cómo quieres entrar.</p>
      </div>

      {!pidiendo ? (
        <div className="flex flex-col gap-3">
          {OPCIONES.map(({ perfil, titulo, texto, icono: Icono }) => (
            <button
              key={perfil}
              type="button"
              onClick={() => elegir(perfil)}
              className="flex items-center gap-4 rounded-[18px] bg-card p-4 text-left transition-colors hover:bg-muted/60"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                <Icono className="size-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{titulo}</span>
                <span className="block text-sm text-muted-foreground">{texto}</span>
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
          <label htmlFor="clave" className="font-semibold">
            Clave de acceso · {NOMBRE_PERFIL[pidiendo]}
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
            className="h-12 rounded-xl border border-border bg-background px-4 text-base tracking-widest outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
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
          <p className="text-xs text-muted-foreground">Acceso de demostración.</p>
        </form>
      )}
    </main>
  );
}
