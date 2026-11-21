import { Consulta } from "@/components/consulta";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-6 pb-24">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Vetta</h1>
        <p className="text-muted-foreground">¿Es seguro para tu perro o gato? Medicamentos y productos para mascotas.</p>
      </header>

      <Consulta />

      <p className="fixed inset-x-0 bottom-0 border-t bg-background/95 px-4 py-3 text-center text-sm font-medium backdrop-blur">
        Resultado orientativo, no sustituye al veterinario.
      </p>
    </main>
  );
}
