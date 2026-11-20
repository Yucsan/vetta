import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-4">
      <header className="pt-6">
        <h1 className="text-3xl font-bold">Vetta</h1>
        <p className="text-muted-foreground">¿Es seguro este medicamento para tu perro o gato?</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Escanea el medicamento</CardTitle>
          <CardDescription>O escribe el código nacional (CN) de la caja.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button size="lg" disabled>Escanear (próximamente)</Button>
          <Input inputMode="numeric" placeholder="CN, p. ej. 720447" disabled />
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        Resultado orientativo, no sustituye al veterinario.
      </p>
    </main>
  );
}
