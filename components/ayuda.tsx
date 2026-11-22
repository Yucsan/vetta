"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronDown, Mail, RotateCcw, Search } from "lucide-react";
import { reiniciarApp } from "@/lib/premium";
import { Logo } from "@/components/logo";
import { PUNTO_COLOR, type ColorVetta } from "@/components/colores";
import { cn } from "@/lib/utils";

export const EMAIL_CONTACTO = "vetta.contacto@vetta.com"; // ficticio para el prototipo

type Etiqueta = { color: ColorVetta; titulo: string; texto: string };
type Pregunta = { id: string; p: string; r: string[]; etiquetas?: Etiqueta[] };
type Seccion = { titulo: string; preguntas: Pregunta[] };

// Textos de "Sobre Vetta" (documento del equipo) ajustados a cómo funciona la app (21-nov).
const SECCIONES: Seccion[] = [
  {
    titulo: "Problemas frecuentes",
    preguntas: [
      {
        id: "camara-no-lee",
        p: "La cámara no lee el código",
        r: [
          "Pon el envase con buena luz y que el código ocupe buena parte de la pantalla, sin reflejos.",
          "Si aun así no lo lee, pulsa «Hacer foto del código» o escribe a mano el código nacional (CN) o el número del código de barras.",
        ],
      },
      {
        id: "permiso-camara",
        p: "No me deja usar la cámara",
        r: [
          "Permite el uso de la cámara en los ajustes del navegador (el icono junto a la dirección web) y vuelve a intentarlo.",
          "Mientras tanto, puedes hacer una foto del código o escribirlo a mano.",
        ],
      },
      {
        id: "que-es-cn",
        p: "¿Qué es el código nacional (CN)?",
        r: [
          "Es el número de 6 cifras que llevan los medicamentos en España. Suele aparecer en la caja junto al código de barras.",
        ],
      },
      {
        id: "no-encuentra",
        p: "Vetta no encuentra mi producto",
        r: [
          "Si un producto no aparece en ningún registro, te lo decimos claramente en lugar de darte una respuesta a ciegas: consulta a tu veterinario o farmacéutico.",
          "En piensos y snacks puedes pulsar «Fotografiar ingredientes» para buscar ingredientes de riesgo en la etiqueta.",
        ],
      },
      {
        id: "se-lo-ha-comido",
        p: "Mi mascota se ha comido algo peligroso",
        r: [
          "No esperes a que aparezcan síntomas: llama a tu veterinario. Si no lo localizas, acude a una clínica de urgencias 24 horas.",
        ],
      },
      {
        id: "dosis",
        p: "¿Por qué Vetta no me dice la dosis?",
        r: [
          "Vetta nunca da dosis. La dosis depende de cada animal y la decide tu veterinario.",
        ],
      },
      {
        id: "pendiente-revision",
        p: "¿Qué significa «Pendiente de revisión»?",
        r: [
          "Que nuestro farmacéutico todavía no ha revisado ese dato. Mientras no esté revisado, nunca lo damos como seguro.",
        ],
      },
      {
        id: "cambiar-perfil",
        p: "¿Cómo cambio de perfil?",
        r: [
          "Pulsa los tres puntos (⋮) arriba a la derecha y elige «Cambiar perfil». Los perfiles de farmacia y veterinario piden clave.",
        ],
      },
      {
        id: "mis-datos",
        p: "¿Guardáis mis datos?",
        r: [
          "Guardamos el código consultado y el resultado, sin ningún dato personal, para mejorar Vetta.",
          "Las fotos se leen en tu propio móvil y no se guardan. Tu perfil se recuerda solo en este dispositivo.",
        ],
      },
    ],
  },
  {
    titulo: "Sobre Vetta",
    preguntas: [
      {
        id: "que-es",
        p: "¿Qué es Vetta?",
        r: [
          "Vetta es una aplicación web que ayuda a veterinarios, farmacéuticos y dueños de mascotas a consultar información contrastada sobre los productos que dan a perros y gatos: medicamentos, piensos y complementos alimenticios. Nuestro objetivo es que puedas tomar las mejores decisiones sobre la salud de tu animal con criterios rigurosos.",
          "En España, los medicamentos veterinarios se dispensan en farmacias y otros establecimientos autorizados, y muchos de ellos solo con receta veterinaria. Pero la información oficial sobre estos productos está repartida entre distintas fuentes y no siempre es fácil de encontrar. En Vetta la reunimos en un solo lugar para que profesionales y particulares puedan consultarla de forma cómoda y seguir las indicaciones de los organismos competentes.",
        ],
      },
      {
        id: "independiente",
        p: "¿Es Vetta independiente?",
        r: [
          "Sí. Vetta no tiene relación con ninguna marca ni fabricante y no incluye publicidad de ningún tipo, y mucho menos de medicamentos veterinarios. Clasificamos los productos a partir de fuentes oficiales y bases de datos abiertas, con criterios públicos e iguales para todos. El proyecto se financia con las suscripciones de los profesionales que usan la aplicación.",
        ],
      },
      {
        id: "fuentes",
        p: "¿De dónde salen los datos?",
        r: [
          "Medicamentos. Consultamos en directo los registros oficiales de la Agencia Española de Medicamentos y Productos Sanitarios (AEMPS): CIMAVet, con todos los medicamentos veterinarios autorizados en España, y CIMA, con los medicamentos de uso humano (los del botiquín de casa).",
          "Para verificar los productos veterinarios usamos también la UPD (Union Product Database), el registro oficial de medicamentos veterinarios autorizados en la Unión Europea, gestionado por la Agencia Europea de Medicamentos.",
          "Así sabemos el estado de autorización, los principios activos y las especies para las que está indicado cada medicamento. Los veterinarios y farmacéuticos pueden consultar además la ficha técnica y el prospecto.",
          "Revisión farmacéutica. Lo que es seguro o peligroso para perros y gatos lo revisa el farmacéutico de Vetta. Mientras un dato no esté revisado, no lo damos como seguro.",
          "Piensos y complementos. Para estos productos no existe un registro oficial comparable. Por eso usamos Open Pet Food Facts, una base de datos abierta, gratuita y colaborativa sobre alimentación para mascotas de todo el mundo, impulsada por la organización sin ánimo de lucro Open Food Facts. Sus voluntarios recogen la composición, los ingredientes, la información nutricional y el etiquetado de miles de productos. Los datos se publican bajo la licencia ODbL v1.0, que permite reutilizarlos, también con fines comerciales, siempre que se cite su origen (openpetfoodfacts.org).",
          "Comida de personas. Si escaneas un alimento para personas, lo identificamos con Open Food Facts (openfoodfacts.org, misma licencia ODbL) y lo cruzamos con nuestra lista de alimentos peligrosos para perros y gatos.",
          "Seguiremos incorporando nuevas fuentes, siempre rigurosas, para reunir en Vetta toda la información que hoy está dispersa.",
        ],
      },
      {
        id: "colores",
        p: "¿Cómo clasifica Vetta los productos?",
        r: [
          "Cada producto, ya sea un pienso, un complemento o un medicamento, recibe uno de estos cuatro colores para tu perro y para tu gato:",
        ],
        etiquetas: [
          {
            color: "verde",
            titulo: "Seguro",
            texto:
              "Nuestro farmacéutico lo ha revisado y es apto para la especie de tu animal. Úsalo siempre según las indicaciones de tu veterinario o farmacéutico.",
          },
          {
            color: "azul",
            titulo: "Medicamento veterinario",
            texto:
              "Medicamento autorizado en España para la especie de tu animal. Úsalo solo con la pauta de tu veterinario.",
          },
          {
            color: "ambar",
            titulo: "Sin datos suficientes",
            texto:
              "No tenemos información revisada sobre este producto. Antes que darte una respuesta incompleta, preferimos decírtelo claramente: consulta a tu veterinario o farmacéutico.",
          },
          {
            color: "rojo",
            titulo: "No indicado o peligroso",
            texto:
              "El producto no está indicado para la especie de tu mascota o contiene sustancias que pueden ser perjudiciales para ella. Te explicamos por qué y qué riesgos tiene y, si procede, qué hacer en caso de ingestión. Y no nos andamos con medias tintas: si tu mascota lo ha tomado, acude a tu veterinario.",
          },
        ],
      },
    ],
  },
];

function normalizar(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function textoDe(q: Pregunta) {
  // Incluye el nombre del color (verde, azul, ambar, rojo) para poder buscar "azul" o "colores".
  const etiquetas = (q.etiquetas ?? []).flatMap((e) => [e.color, e.titulo, e.texto]);
  return normalizar([q.p, ...q.r, ...etiquetas, etiquetas.length ? "color colores semaforo" : ""].join(" "));
}

/** Panel a pantalla completa: buscador, problemas frecuentes, Sobre Vetta y contacto. */
export function Ayuda({ onCerrar }: { onCerrar: () => void }) {
  const [busqueda, setBusqueda] = useState("");
  const [abiertas, setAbiertas] = useState<Set<string>>(new Set());
  const [reiniciando, setReiniciando] = useState(false);

  // Bloquea el scroll de la página de debajo y cierra con Escape.
  useEffect(() => {
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = previo;
      document.removeEventListener("keydown", tecla);
    };
  }, [onCerrar]);

  const filtradas = useMemo(() => {
    const palabras = normalizar(busqueda).split(/\s+/).filter(Boolean);
    if (!palabras.length) return SECCIONES;
    return SECCIONES.map((s) => ({
      ...s,
      preguntas: s.preguntas.filter((q) => {
        const t = textoDe(q);
        return palabras.every((w) => t.includes(w));
      }),
    })).filter((s) => s.preguntas.length);
  }, [busqueda]);

  const buscando = busqueda.trim().length > 0;

  function alternar(id: string) {
    setAbiertas((prev) => {
      const nuevo = new Set(prev);
      if (nuevo.has(id)) nuevo.delete(id);
      else nuevo.add(id);
      return nuevo;
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ayuda-titulo"
      className="fixed inset-0 z-40 overflow-y-auto bg-background"
    >
      <div className="mx-auto flex w-full max-w-[480px] flex-col gap-4 px-4 pt-4 pb-10">
        <button
          type="button"
          onClick={onCerrar}
          className="flex w-fit items-center gap-1 rounded-full py-2 pr-3 text-[15px] font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-5" /> Volver
        </button>

        <h1 id="ayuda-titulo" className="px-1 text-[30px] leading-tight font-bold tracking-[-0.03em]">
          Ayuda y acerca de Vetta
        </h1>

        <label className="relative block">
          <span className="sr-only">Buscar en la ayuda</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Busca tu duda: cámara, dosis, colores…"
            className="h-12 w-full rounded-xl border border-border bg-card pr-4 pl-12 text-base outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          />
        </label>

        {filtradas.map((s) => (
          <section key={s.titulo} className="flex flex-col gap-2">
            <h2 className="px-1 text-sm font-semibold tracking-wide text-muted-foreground uppercase">{s.titulo}</h2>
            <div className="divide-y divide-border overflow-hidden rounded-[18px] bg-card">
              {s.preguntas.map((q) => {
                const abierta = buscando || abiertas.has(q.id);
                return (
                  <div key={q.id}>
                    <button
                      type="button"
                      onClick={() => alternar(q.id)}
                      aria-expanded={abierta}
                      className="flex w-full items-center gap-3 px-4 py-3.5 text-left font-semibold"
                    >
                      <span className="flex-1">{q.p}</span>
                      <ChevronDown
                        className={cn("size-5 shrink-0 text-muted-foreground transition-transform", abierta && "rotate-180")}
                      />
                    </button>
                    {abierta && (
                      <div className="flex flex-col gap-2.5 px-4 pb-4 text-[15px] leading-relaxed text-foreground/85">
                        {q.r.map((parrafo, i) => (
                          <p key={i}>{parrafo}</p>
                        ))}
                        {q.etiquetas?.map((e) => (
                          <div key={e.color} className="flex gap-3 rounded-xl bg-background p-3">
                            <span className={cn("mt-1.5 size-3 shrink-0 rounded-full", PUNTO_COLOR[e.color])} aria-hidden />
                            <p>
                              <strong className="text-foreground">{e.titulo}.</strong> {e.texto}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {buscando && filtradas.length === 0 && (
          <p className="rounded-[18px] bg-card p-4 text-[15px] text-muted-foreground">
            No hemos encontrado nada sobre «{busqueda.trim()}». Escríbenos y te ayudamos.
          </p>
        )}

        <section className="flex flex-col gap-2">
          <h2 className="px-1 text-sm font-semibold tracking-wide text-muted-foreground uppercase">Contacto</h2>
          <a
            href={`mailto:${EMAIL_CONTACTO}`}
            className="flex items-center gap-3 rounded-[18px] bg-card p-4 hover:bg-muted/60"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
              <Mail className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold">Escríbenos</span>
              <span className="block truncate text-sm text-muted-foreground">{EMAIL_CONTACTO}</span>
            </span>
          </a>
        </section>

        <div className="flex flex-col items-center gap-1 pt-4 text-center text-sm text-muted-foreground">
          <Logo />
          <p>Resultado orientativo, no sustituye al veterinario.</p>
        </div>

        {reiniciando ? (
          <div className="flex flex-col gap-2 rounded-[18px] bg-card p-4 text-center text-sm">
            <p className="font-semibold">¿Seguro? Se borrarán las emergencias y el progreso, y volverás a la entrada.</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onCerrar();
                  reiniciarApp();
                  window.scrollTo(0, 0);
                }}
                className="h-11 flex-1 rounded-xl bg-destructive font-semibold text-white"
              >
                Sí, reiniciar
              </button>
              <button type="button" onClick={() => setReiniciando(false)} className="h-11 flex-1 rounded-xl border font-semibold">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setReiniciando(true)}
            className="mx-auto flex items-center gap-1.5 py-2 text-xs text-muted-foreground"
          >
            <RotateCcw className="size-3.5" /> Reiniciar app
          </button>
        )}
      </div>
    </div>
  );
}
