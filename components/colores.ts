// Colores del semáforo con la paleta Vetta (guía del equipo).
export type ColorVetta = "verde" | "azul" | "ambar" | "rojo" | "gris";

export const CAJA: Record<ColorVetta, string> = {
  verde: "bg-[var(--vetta-verde-bg)] border-[var(--vetta-verde)] text-[var(--vetta-verde-osc)]",
  azul: "bg-[var(--vetta-azul-bg)] border-[var(--vetta-azul)] text-[var(--vetta-azul)]",
  ambar: "bg-[var(--vetta-ambar-bg)] border-[var(--vetta-ambar)] text-[var(--vetta-ambar)]",
  rojo: "bg-[var(--vetta-rojo-bg)] border-[var(--vetta-rojo)] text-[var(--vetta-rojo)]",
  gris: "bg-muted border-border text-muted-foreground",
};

export const PUNTO_COLOR: Record<ColorVetta, string> = {
  verde: "bg-[var(--vetta-verde)]",
  azul: "bg-[var(--vetta-azul)]",
  ambar: "bg-[var(--vetta-ambar)]",
  rojo: "bg-[var(--vetta-rojo)]",
  gris: "bg-[#C7C7CC]",
};
