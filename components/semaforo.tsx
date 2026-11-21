import { Cat, CircleCheck, CircleX, Dog, ShieldPlus, TriangleAlert } from "lucide-react";
import type { Color, Especie, ResultadoEspecie } from "@/lib/semaforo";
import { cn } from "@/lib/utils";
import { CAJA, PUNTO_COLOR } from "@/components/colores";

const ESTILO: Record<Color, { caja: string; icono: typeof CircleCheck; texto: string; sub: string }> = {
  verde: {
    caja: CAJA.verde,
    icono: CircleCheck,
    texto: "Seguro",
    sub: "Revisado por el farmacéutico de Vetta",
  },
  azul: {
    caja: CAJA.azul,
    icono: ShieldPlus,
    texto: "Medicamento veterinario",
    sub: "", // se rellena con la especie
  },
  ambar: {
    caja: CAJA.ambar,
    icono: TriangleAlert,
    texto: "Consulta a tu farmacéutico o veterinario",
    sub: "Aún no tenemos datos revisados para darte una respuesta segura.",
  },
  rojo: {
    caja: CAJA.rojo,
    icono: CircleX,
    texto: "Peligro",
    sub: "No se lo des sin hablar con tu veterinario",
  },
};

export function Semaforo({ especie, resultado }: { especie: Especie; resultado: ResultadoEspecie }) {
  const e = ESTILO[resultado.color];
  const Icono = e.icono;
  const Animal = especie === "perro" ? Dog : Cat;
  // Mensaje de los datos del equipo (Jesús) si existe; si no, el texto genérico del color.
  const sub = resultado.mensaje
    ? resultado.mensaje
    : resultado.color === "azul"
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
          <p className="text-lg font-bold leading-tight">{resultado.titulo ?? e.texto}</p>
          <p className="text-sm opacity-80">{sub}</p>
        </div>
      </div>
      {resultado.avisos.map((a) => (
        <p key={a.excipiente} className="flex items-start gap-1.5 rounded-lg bg-white/70 p-2 text-sm">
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

export const PUNTO: Record<Color, string> = PUNTO_COLOR;
