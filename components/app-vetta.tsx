"use client";

import { useCallback, useState } from "react";
import { Ayuda } from "@/components/ayuda";
import { Comprobar } from "@/components/comprobar";
import { Entrada } from "@/components/entrada";
import { Logo } from "@/components/logo";
import { MenuVetta } from "@/components/menu-vetta";
import { NOMBRE_PERFIL, PerfilContext, esProfesional, usePerfilGuardado } from "@/lib/perfil";

/** Raíz de la app: pide perfil si no hay y, si lo hay, muestra la pantalla principal. */
export function AppVetta() {
  const perfil = usePerfilGuardado();
  const [ayuda, setAyuda] = useState(false);
  const abrirAyuda = useCallback(() => setAyuda(true), []);
  const cerrarAyuda = useCallback(() => setAyuda(false), []);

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
            <MenuVetta onAyuda={abrirAyuda} />
          </div>
        </header>

        {ayuda && <Ayuda onCerrar={cerrarAyuda} />}

        <h1 className="px-1 text-[30px] leading-tight font-bold tracking-[-0.03em]">¿Es seguro para tu mascota?</h1>

        <Comprobar />

        <p className="fixed inset-x-0 bottom-0 border-t bg-background/95 px-4 py-3 text-center text-sm font-medium backdrop-blur">
          Resultado orientativo, no sustituye al veterinario.
        </p>
      </main>
    </PerfilContext.Provider>
  );
}
