"use client";

import { LogOut } from "lucide-react";
import { Comprobar } from "@/components/comprobar";
import { Entrada } from "@/components/entrada";
import { Logo } from "@/components/logo";
import { NOMBRE_PERFIL, PerfilContext, esProfesional, guardarPerfil, usePerfilGuardado } from "@/lib/perfil";

/** Raíz de la app: pide perfil si no hay y, si lo hay, muestra la pantalla principal. */
export function AppVetta() {
  const perfil = usePerfilGuardado();

  if (perfil === undefined) return null; // leyendo el perfil del móvil
  if (perfil === null) return <Entrada />;

  return (
    <PerfilContext.Provider value={perfil}>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pb-24">
        <header className="flex items-center justify-between gap-2 px-1 pt-5 pb-1">
          <Logo />
          <div className="flex items-center gap-2">
            {esProfesional(perfil) && (
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                {NOMBRE_PERFIL[perfil]}
              </span>
            )}
            <button
              type="button"
              onClick={() => guardarPerfil(null)}
              className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
            >
              <LogOut className="size-3.5" /> Cambiar perfil
            </button>
          </div>
        </header>

        <h1 className="px-1 text-[30px] leading-tight font-bold tracking-[-0.03em]">¿Es seguro para tu mascota?</h1>

        <Comprobar />

        <p className="fixed inset-x-0 bottom-0 border-t bg-background/95 px-4 py-3 text-center text-sm font-medium backdrop-blur">
          Resultado orientativo, no sustituye al veterinario.
        </p>
      </main>
    </PerfilContext.Provider>
  );
}
