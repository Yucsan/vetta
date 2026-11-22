"use client";

// Vetta Premium (DEMO). Todo es ficticio: el dueño, la mascota, la clínica y las alertas.
// Las alertas se guardan en este móvil (localStorage), así el dueño avisa, cambia de perfil
// y el veterinario la ve en la misma app. No se envía nada a ningún sitio.

import { useSyncExternalStore } from "react";
import { guardarPerfil } from "@/lib/perfil";

export const DUENO_DEMO = { usuario: "maria.demo", nombre: "María" };

export const MASCOTA_DEMO = {
  nombre: "Luna",
  especie: "perro" as const,
  raza: "Mestiza",
  edad: "4 años",
  etapa: "adulto" as const,
  peso: "12 kg",
};

export const CLINICA_DEMO = {
  nombre: "Clínica Veterinaria Triana",
  veterinario: "Dra. Ruiz",
  telefono: "+34 600 000 000", // ficticio
};

export type EstadoAlerta = "pendiente" | "aceptada" | "rechazada";

export type Alerta = {
  id: string;
  mascota: string;
  dueno: string;
  motivo: string;
  detalle: string;
  creada: number;
  estado: EstadoAlerta;
  respondida?: number;
};

const CLAVE = "vetta_alertas";
const VACIA: Alerta[] = [];
const oyentes = new Set<() => void>();
let memoria: Alerta[] | undefined;

function leer(): Alerta[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    return Array.isArray(v) ? v : VACIA;
  } catch {
    return VACIA;
  }
}

function escribir(lista: Alerta[]) {
  memoria = lista;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    /* sin almacenamiento: dura hasta recargar */
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  const otraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      memoria = leer();
      f();
    }
  };
  window.addEventListener("storage", otraPestana);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", otraPestana);
  };
}

export function useAlertas(): Alerta[] {
  return useSyncExternalStore(
    suscribir,
    () => (memoria === undefined ? (memoria = leer()) : memoria),
    () => VACIA,
  );
}

export function crearAlerta(motivo: string, detalle: string) {
  const nueva: Alerta = {
    id: String(Date.now()),
    mascota: MASCOTA_DEMO.nombre,
    dueno: DUENO_DEMO.nombre,
    motivo,
    detalle,
    creada: Date.now(),
    estado: "pendiente",
  };
  escribir([nueva, ...(memoria ?? leer())]);
}

export function responderAlerta(id: string, estado: Exclude<EstadoAlerta, "pendiente">) {
  escribir((memoria ?? leer()).map((a) => (a.id === id ? { ...a, estado, respondida: Date.now() } : a)));
}

/** Borra las alertas (para repetir la demo). */
export function borrarAlertas() {
  escribir([]);
}

/** "Reiniciar app" (Ayuda): borra emergencias y progreso de la guía y cierra sesión. */
export function reiniciarApp() {
  borrarAlertas();
  try {
    localStorage.removeItem("vetta_guia");
  } catch {
    /* sin almacenamiento */
  }
  guardarPerfil(null);
}

export function hora(ms: number) {
  return new Date(ms).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}
