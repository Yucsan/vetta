import { Comprobar } from "@/components/comprobar";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-4 pb-24">
      <header className="flex items-center justify-between px-1 pt-5 pb-1">
        <Logo />
      </header>

      <h1 className="px-1 text-[30px] leading-tight font-bold tracking-[-0.03em]">¿Es seguro para tu mascota?</h1>

      <Comprobar />

      <p className="fixed inset-x-0 bottom-0 border-t bg-background/95 px-4 py-3 text-center text-sm font-medium backdrop-blur">
        Resultado orientativo, no sustituye al veterinario.
      </p>
    </main>
  );
}
