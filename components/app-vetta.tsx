"use client";

import { useCallback, useState } from "react";
import { Bell, BookOpen, CircleHelp, ScanLine, Siren } from "lucide-react";
import { Ayuda } from "@/components/ayuda";
import { Comprobar } from "@/components/comprobar";
import { Emergencia } from "@/components/emergencia";
import { Entrada } from "@/components/entrada";
import { Guia } from "@/components/guia";
import { HaztePremium } from "@/components/hazte-premium";
import { Logo } from "@/components/logo";
import { MenuVetta } from "@/components/menu-vetta";
import { PanelVeterinario } from "@/components/panel-veterinario";
import { NOMBRE_PERFIL, PerfilContext, esProfesional, usePerfilGuardado } from "@/lib/perfil";
import { MASCOTA_DEMO, useAlertas } from "@/lib/premium";

type Pestana = "comprobar" | "guia" | "emergencia";

/** Raíz de la app: pide perfil si no hay y, si lo hay, muestra la pantalla principal. */
export function AppVetta() {
  const perfil = usePerfilGuardado();
  const [ayuda, setAyuda] = useState(false);
  const [pestana, setPestana] = useState<Pestana>("comprobar");
  const abrirAyuda = useCallback(() => setAyuda(true), []);
  const cerrarAyuda = useCallback(() => setAyuda(false), []);
  const pendientes = useAlertas().filter((a) => a.estado === "pendiente").length;

  if (perfil === undefined) return null; // leyendo el perfil del móvil
  if (perfil === null) {
    // Al cerrar sesión, la próxima entrada empieza siempre en el escáner.
    if (pestana !== "comprobar") setPestana("comprobar");
    return <Entrada />;
  }

  const premium = perfil === "premium";
  const veterinario = perfil === "veterinario";
  const vista: Pestana = premium ? pestana : "comprobar";

  function ir(p: Pestana) {
    setPestana(p);
    window.scrollTo(0, 0);
  }

  return (
    <PerfilContext.Provider value={perfil}>
      <main className={`mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 ${premium ? "pb-40" : "pb-24"}`}>
        <header className="flex items-center justify-between gap-2 px-1 pt-5 pb-1">
          <Logo />
          <div className="flex items-center gap-2">
            {(esProfesional(perfil) || premium) && (
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                {premium ? `Plus · ${MASCOTA_DEMO.nombre}` : NOMBRE_PERFIL[perfil]}
              </span>
            )}
            {veterinario && (
              <a
                href="#urgencias"
                className="relative flex size-10 items-center justify-center rounded-full hover:bg-muted"
                aria-label={`Urgencias: ${pendientes} pendientes`}
              >
                <Bell className="size-5" />
                {pendientes > 0 && (
                  <span className="absolute top-0.5 right-0.5 flex size-5 animate-pulse items-center justify-center rounded-full bg-destructive text-[11px] font-bold text-white">
                    {pendientes}
                  </span>
                )}
              </a>
            )}
            <MenuVetta onAyuda={abrirAyuda} />
          </div>
        </header>

        {ayuda && <Ayuda onCerrar={cerrarAyuda} />}

        {vista === "comprobar" && (
          <>
            {veterinario && <PanelVeterinario />}
            <h1 className="px-1 text-[min(24px,6.4vw)] leading-tight font-bold tracking-[-0.03em] whitespace-nowrap">
              ¿Es seguro para tu mascota?
            </h1>
            <Comprobar />
            {perfil === "propietario" && <HaztePremium />}
          </>
        )}
        {vista === "guia" && <Guia onComprobar={() => ir("comprobar")} />}
        {vista === "emergencia" && <Emergencia />}

        {premium ? (
          <nav className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
            <p className="px-4 pt-2 text-center text-xs font-medium">Resultado orientativo, no sustituye al veterinario.</p>
            <div className="mx-auto flex max-w-[480px] items-end px-2 pt-1 pb-2">
              <TabBoton activo={vista === "comprobar"} onClick={() => ir("comprobar")} icono={ScanLine} texto="Comprobar" />
              <TabBoton activo={vista === "guia"} onClick={() => ir("guia")} icono={BookOpen} texto="Guía" />
              <button
                type="button"
                onClick={() => ir("emergencia")}
                className={`mx-1 flex flex-1 flex-col items-center gap-0.5 rounded-2xl bg-destructive px-2 py-2 text-[11px] font-bold text-white shadow-md ${
                  vista === "emergencia" ? "ring-3 ring-destructive/30" : ""
                }`}
              >
                <Siren className="size-6" />
                Emergencia
              </button>
              <TabBoton activo={ayuda} onClick={abrirAyuda} icono={CircleHelp} texto="Ayuda" />
            </div>
          </nav>
        ) : (
          <p className="fixed inset-x-0 bottom-0 border-t bg-background/95 px-4 py-3 text-center text-sm font-medium backdrop-blur">
            Resultado orientativo, no sustituye al veterinario.
          </p>
        )}
      </main>
    </PerfilContext.Provider>
  );
}

function TabBoton({
  activo,
  onClick,
  icono: Icono,
  texto,
}: {
  activo: boolean;
  onClick: () => void;
  icono: typeof Bell;
  texto: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[11px] font-semibold ${
        activo ? "text-secondary-foreground" : "text-muted-foreground"
      }`}
    >
      <Icono className="size-6" />
      {texto}
    </button>
  );
}
