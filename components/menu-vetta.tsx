"use client";

import { useEffect, useRef, useState } from "react";
import { CircleHelp, EllipsisVertical, LogOut } from "lucide-react";
import { guardarPerfil } from "@/lib/perfil";

/** Menú ⋮ de la cabecera: cambiar perfil y abrir la ayuda. */
export function MenuVetta({ onAyuda }: { onAyuda: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    function fuera(e: PointerEvent) {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    }
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") setAbierto(false);
    }
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const opcion =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] font-medium hover:bg-muted focus-visible:bg-muted focus-visible:outline-none";

  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-label="Menú"
        aria-haspopup="menu"
        aria-expanded={abierto}
        className="flex size-10 items-center justify-center rounded-full text-foreground hover:bg-muted"
      >
        <EllipsisVertical className="size-5" />
      </button>
      {abierto && (
        <div role="menu" className="absolute top-11 right-0 z-30 w-64 rounded-xl border bg-card p-1.5 shadow-lg">
          <button
            type="button"
            role="menuitem"
            className={opcion}
            onClick={() => {
              setAbierto(false);
              onAyuda();
            }}
          >
            <CircleHelp className="size-5 text-muted-foreground" /> Ayuda y acerca de Vetta
          </button>
          <button
            type="button"
            role="menuitem"
            className={opcion}
            onClick={() => {
              setAbierto(false);
              guardarPerfil(null);
            }}
          >
            <LogOut className="size-5 text-muted-foreground" /> Cambiar perfil
          </button>
        </div>
      )}
    </div>
  );
}
