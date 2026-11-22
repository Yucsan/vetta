"use client";

// Perfiles de la demo. Login FICTICIO: no hay seguridad real, solo se comprueba la clave
// para enseñar la vista profesional. El perfil se recuerda en el propio móvil.

import { createContext, useContext, useSyncExternalStore } from "react";

export type Perfil = "propietario" | "premium" | "farmaceutico" | "veterinario";

export const CLAVE_DEMO = "1234";
const CLAVE_STORAGE = "vetta_perfil";

export const NOMBRE_PERFIL: Record<Perfil, string> = {
  propietario: "Dueño de mascota",
  premium: "Plus",
  farmaceutico: "Farmacia",
  veterinario: "Veterinario",
};

export function esProfesional(p: Perfil | null): boolean {
  return p === "farmaceutico" || p === "veterinario";
}

const oyentes = new Set<() => void>();

function leer(): Perfil | null {
  try {
    const v = localStorage.getItem(CLAVE_STORAGE);
    return v === "propietario" || v === "premium" || v === "farmaceutico" || v === "veterinario" ? v : null;
  } catch {
    return null;
  }
}

export function guardarPerfil(p: Perfil | null) {
  try {
    if (p) localStorage.setItem(CLAVE_STORAGE, p);
    else localStorage.removeItem(CLAVE_STORAGE);
  } catch {
    /* sin almacenamiento: el perfil dura hasta recargar */
  }
  memoria = p;
  oyentes.forEach((f) => f());
}

let memoria: Perfil | null | undefined;

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => oyentes.delete(f);
}

/** Perfil actual. `undefined` mientras se lee del móvil (primer render). */
export function usePerfilGuardado(): Perfil | null | undefined {
  return useSyncExternalStore(
    suscribir,
    () => (memoria === undefined ? (memoria = leer()) : memoria),
    () => undefined,
  );
}

export const PerfilContext = createContext<Perfil | null>(null);

export function usePerfil(): Perfil | null {
  return useContext(PerfilContext);
}
