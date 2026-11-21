import { Cat, CircleCheck, CircleX, Dog, ShieldPlus, TriangleAlert } from "lucide-react";
import type { Color, Especie, ResultadoEspecie } from "@/lib/semaforo";
import { cn } from "@/lib/utils";

const ESTILO: Record<Color, { caja: string; icono: typeof CircleCheck; texto: string; sub: string }> = {
  verde: {
    caja: "bg-emerald-50 border-emerald-600 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100",
    icono: CircleCheck,
    texto: "Seguro",
    sub: "Revisado por veterinario",
  },
  azul: {
    caja: "bg-sky-50 border-sky-600 text-sky-950 dark:bg-sky-950 dark:text-sky-100",
    icono: ShieldPlus,
    texto: "Medicamento veterinario",
    sub: "", // se rellena con la especie
  },
  ambar: {
    caja: "bg-amber-50 border-amber-500 text-amber-950 dark:bg-amber-950 dark:text-amber-100",
    icono: TriangleAlert,
    texto: "Consulta a tu veterinario",
    sub: "No tenemos datos revisados suficientes",
  },
  rojo: {
    caja: "bg-red-50 border-red-600 text-red-900 dark:bg-red-950 dark:text-red-100",
    icono: CircleX,
    texto: "Peligroso",
    sub: "No se lo des sin hablar con tu veterinario",
  },
};

export function Semaforo({ especie, resultado }: { especie: Especie; resultado: ResultadoEspecie }) {
  const e = ESTILO[resultado.color];
  const Icono = e.icono;
  const Animal = especie === "perro" ? Dog : Cat;
  const sub =
    resultado.color === "azul"
      ? `Autorizado para ${especie === "perro" ? "perros" : "gatos"}. Úsalo solo con la pauta de tu veterinario.`
      : e.sub;
  return (
    <div className={cn("flex flex-col gap-2 rounded-xl border-2 p-4", e.caja)} role="status" aria-label={`${especie}: ${e.texto}`}>
      <div className="flex items-center gap-3">
        <Icono className="size-10 shrink-0" strokeWidth={2.25} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-medium uppercase tracking-wide opacity-80">
            <Animal className="size-4" aria-hidden /> {especie}
          </p>
          <p className="text-lg font-bold leading-tight">{e.texto}</p>
          <p className="text-sm opacity-80">{sub}</p>
        </div>
      </div>
      {resultado.avisos.map((a) => (
        <p key={a.excipiente} className="flex items-start gap-1.5 rounded-lg bg-white/60 p-2 text-sm dark:bg-black/20">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Contiene <strong className="capitalize">{a.excipiente.toLowerCase()}</strong>, tóxico para{" "}
            {especie === "perro" ? "perros" : "gatos"} según la dosis.
          </span>
        </p>
      ))}
    </div>
  );
}

export const PUNTO: Record<Color, string> = {
  verde: "bg-emerald-600",
  azul: "bg-sky-600",
  ambar: "bg-amber-500",
  rojo: "bg-red-600",
};
